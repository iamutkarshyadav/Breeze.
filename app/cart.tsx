import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { authService } from '@/services';
import {
  useAuthStore,
  useCartStore,
  useLocationStore,
  useUiStore,
} from '@/store';
import {
  colors,
  fonts,
  formatRupees,
  radii,
  spacing,
  tabularStyle,
  typography,
} from '@/theme/tokens';

/**
 * Screen 27: Cart / The Honest Bill (delivery only — zero pickup toggle)
 * + Screen 29: Phone Login Sheet (STEP 1 OF 2)
 * + Screen 30: OTP Verification Sheet (STEP 2 OF 2)
 */
export default function CartScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const items = useCartStore((s) => s.items);
  const kitchenId = useCartStore((s) => s.kitchenId);
  const kitchenName = useCartStore((s) => s.kitchenName);
  const incrementItem = useCartStore((s) => s.incrementItem);
  const decrementItem = useCartStore((s) => s.decrementItem);
  const getBillBreakdown = useCartStore((s) => s.getBillBreakdown);

  const selectedPin = useLocationStore((s) => s.selectedPin);
  const profile = useAuthStore((s) => s.profile);
  const completeAuth = useAuthStore((s) => s.completeAuth);
  const showToast = useUiStore((s) => s.showToast);

  const [authStep, setAuthStep] = useState<'closed' | 'phone' | 'otp'>('closed');
  const [phoneInput, setPhoneInput] = useState('9845012345');
  const [otpDigits, setOtpDigits] = useState('4821');
  const [authLoading, setAuthLoading] = useState(false);
  const [resendSec, setResendSec] = useState(24);

  useEffect(() => {
    if (authStep !== 'otp' || resendSec <= 0) return;
    const t = setTimeout(() => setResendSec((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [authStep, resendSec]);

  const bill = getBillBreakdown();
  const areaShort = selectedPin.areaName.split('·')[0].trim();

  const handleContinue = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    if (profile.isAuthenticated) {
      router.push('/checkout/address');
    } else {
      setAuthStep('phone');
    }
  };

  const handleSendOtp = async () => {
    setAuthLoading(true);
    const res = await authService.sendPhoneOtp(phoneInput);
    setAuthLoading(false);
    if (!res.success) {
      showToast(res.error ?? 'Invalid number');
      return;
    }
    setResendSec(24);
    setAuthStep('otp');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };

  const handleVerifyOtp = async () => {
    setAuthLoading(true);
    const res = await authService.verifyPhoneOtp(phoneInput, otpDigits);
    setAuthLoading(false);
    if (!res.success || !res.profile) {
      showToast(res.error ?? 'Invalid code');
      return;
    }
    completeAuth(res.profile);
    setAuthStep('closed');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    router.push('/checkout/address');
  };

  // Empty bag state (also links to Screen 40 edge states)
  if (items.length === 0) {
    return (
      <View style={[styles.root, { paddingTop: Math.max(insets.top, 8) }]}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.iconCircle}>
            <MaterialIcons name="arrow-back" size={20} color={colors.ink} />
          </Pressable>
          <Text style={styles.headerTitle}>The Honest Bill</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.emptyWrap}>
          <View style={styles.emptyIconBox}>
            <MaterialIcons
              name="shopping-bag"
              size={34}
              color={colors.slate}
            />
          </View>
          <Text style={styles.emptyTitle}>Your bag is empty</Text>
          <Text style={styles.emptySub}>
            Zero platform fee, zero bag fee, direct kitchen prices await.
          </Text>
          <Pressable
            onPress={() => router.replace('/(tabs)/home')}
            style={styles.primaryBtn}
          >
            <Text style={styles.primaryBtnText}>Browse Kitchens</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 8) }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconCircle}>
          <MaterialIcons name="arrow-back" size={20} color={colors.ink} />
        </Pressable>
        <Text style={styles.headerTitle}>The Honest Bill</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Delivering To Strip (Delivery Only — No Pickup Toggle) */}
        <View style={styles.deliveryCard}>
          <View style={styles.deliveryLeft}>
            <MaterialIcons name="location-on" size={20} color={colors.primary} />
            <View style={styles.deliveryMeta}>
              <Text style={styles.deliveryTitle}>
                Delivering to {areaShort}
              </Text>
              <Text style={styles.deliverySub} numberOfLines={1}>
                Arriving in 18 mins · {kitchenName}
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => router.push('/onboarding/map')}
            hitSlop={8}
          >
            <Text style={styles.changeLink}>Change</Text>
          </Pressable>
        </View>

        {/* Emerald Savings Banner */}
        <View style={styles.savingsBanner}>
          <Text style={styles.savingsBannerTitle}>
            {formatRupees(bill.totalSavings)} saved on this order — still with
            you.
          </Text>
          <Text style={styles.savingsBannerSub}>
            Zero platform fee, zero bag charge, direct kitchen prices.
          </Text>
        </View>

        {/* Your Bag Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Your Bag</Text>
            <Pressable
              onPress={() =>
                router.push(kitchenId ? `/kitchen/${kitchenId}` : '/(tabs)/home')
              }
            >
              <Text style={styles.addMoreText}>+ Add items</Text>
            </Pressable>
          </View>

          {items.map((item, idx) => (
            <View
              key={item.cartKey}
              style={[styles.bagRow, idx > 0 && styles.bagDivider]}
            >
              <View style={styles.bagLeft}>
                <Text style={styles.bagName}>{item.name}</Text>
                {item.selectedOptions.length > 0 && (
                  <Text style={styles.bagOptions} numberOfLines={1}>
                    {item.selectedOptions.map((o) => o.name).join(', ')}
                  </Text>
                )}
                <Text style={styles.bagStrike}>
                  {formatRupees(item.elsewhereUnitPrice * item.quantity)}
                </Text>
              </View>

              <View style={styles.bagRight}>
                <View style={styles.stepper}>
                  <Pressable
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
                        () => {}
                      );
                      decrementItem(item.cartKey);
                    }}
                    hitSlop={6}
                  >
                    <MaterialIcons name="remove" size={16} color={colors.onInk} />
                  </Pressable>
                  <Text style={styles.stepperQty}>{item.quantity}</Text>
                  <Pressable
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
                        () => {}
                      );
                      incrementItem(item.cartKey);
                    }}
                    hitSlop={6}
                  >
                    <MaterialIcons name="add" size={16} color={colors.onInk} />
                  </Pressable>
                </View>

                <Text style={styles.bagPrice}>
                  {formatRupees(item.unitPrice * item.quantity)}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Honest Bill Breakdown Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Bill Breakdown</Text>

          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Item Total</Text>
            <Text style={styles.billValue}>
              {formatRupees(bill.itemTotal)}
            </Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Delivery Fee</Text>
            <Text style={styles.billValue}>₹0</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Platform & Handling Fee</Text>
            <Text style={styles.billValue}>₹0</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Packaging & GST</Text>
            <Text style={styles.billValue}>
              {formatRupees(bill.gstAmount)}
            </Text>
          </View>

          <View style={styles.dashedDivider} />

          <View style={styles.billTotalRow}>
            <Text style={styles.toPayLabel}>To Pay</Text>
            <Text style={styles.toPayValue}>
              {formatRupees(bill.grandTotal)}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Primary Checkout Bar */}
      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom, 14) },
        ]}
      >
        <Pressable
          onPress={handleContinue}
          style={({ pressed }) => [
            styles.checkoutBtn,
            pressed && styles.btnPressed,
          ]}
        >
          <Text style={styles.checkoutBtnText}>
            {profile.isAuthenticated
              ? 'Add Door Details & Pay'
              : 'Continue to Checkout'}
          </Text>
          <Text style={styles.checkoutBtnPrice}>
            {formatRupees(bill.grandTotal)}
          </Text>
        </Pressable>
      </View>

      {/* Screens 29 & 30: Phone Login + OTP Sheets (ONLY inside Checkout) */}
      <Modal
        visible={authStep !== 'closed'}
        transparent
        animationType="slide"
        onRequestClose={() => setAuthStep('closed')}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.sheetBackdrop}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setAuthStep('closed')}
          />

          <View
            style={[
              styles.authSheet,
              { paddingBottom: Math.max(insets.bottom, 18) },
            ]}
          >
            {authStep === 'phone' ? (
              <>
                <View style={styles.authHeader}>
                  <View style={styles.authHeaderText}>
                    <Text style={styles.stepLabel}>STEP 1 OF 2</Text>
                    <Text style={styles.authTitle}>Enter your phone number</Text>
                    <Text style={styles.authSub}>
                      Used only for rider arrival updates and order receipts.
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => setAuthStep('closed')}
                    style={styles.iconCircle}
                  >
                    <MaterialIcons name="close" size={20} color={colors.ink} />
                  </Pressable>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Mobile Number</Text>
                  <View style={styles.phoneInputBox}>
                    <Text style={styles.prefix}>+91</Text>
                    <TextInput
                      value={phoneInput}
                      onChangeText={setPhoneInput}
                      keyboardType="phone-pad"
                      maxLength={10}
                      placeholder="98450 12345"
                      placeholderTextColor={colors.muted}
                      style={styles.phoneInput}
                    />
                  </View>
                </View>

                <Pressable
                  onPress={handleSendOtp}
                  disabled={authLoading}
                  style={styles.primaryBtnFull}
                >
                  {authLoading ? (
                    <ActivityIndicator color={colors.onPrimary} />
                  ) : (
                    <Text style={styles.primaryBtnText}>Send OTP</Text>
                  )}
                </Pressable>

                <Text style={styles.legalNote}>
                  By continuing, you agree to Breeze Terms & Privacy.
                </Text>
              </>
            ) : (
              <>
                <View style={styles.authHeader}>
                  <View style={styles.authHeaderText}>
                    <Text style={styles.stepLabel}>STEP 2 OF 2</Text>
                    <Text style={styles.authTitle}>Verify 4-digit code</Text>
                    <Text style={styles.authSub}>
                      Sent via SMS to +91 {phoneInput}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => setAuthStep('closed')}
                    style={styles.iconCircle}
                  >
                    <MaterialIcons name="close" size={20} color={colors.ink} />
                  </Pressable>
                </View>

                {/* 4 OTP Boxes overlaid with hidden-feel input */}
                <View style={styles.otpRow}>
                  {[0, 1, 2, 3].map((i) => (
                    <View key={i} style={styles.otpBox}>
                      <Text style={styles.otpChar}>
                        {otpDigits[i] ?? ''}
                      </Text>
                    </View>
                  ))}
                  <TextInput
                    value={otpDigits}
                    onChangeText={(v) =>
                      setOtpDigits(v.replace(/\D/g, '').slice(0, 4))
                    }
                    keyboardType="number-pad"
                    maxLength={4}
                    autoFocus
                    style={styles.otpOverlayInput}
                    caretHidden
                  />
                </View>

                <View style={styles.resendRow}>
                  <Text style={styles.resendText}>
                    {resendSec > 0
                      ? `Resend code in ${resendSec}s`
                      : 'Ready to resend'}
                  </Text>
                  <Pressable onPress={() => setAuthStep('phone')}>
                    <Text style={styles.changeLink}>Change number</Text>
                  </Pressable>
                </View>

                <Pressable
                  onPress={handleVerifyOtp}
                  disabled={authLoading}
                  style={styles.primaryBtnFull}
                >
                  {authLoading ? (
                    <ActivityIndicator color={colors.onPrimary} />
                  ) : (
                    <Text style={styles.primaryBtnText}>Verify & Continue</Text>
                  )}
                </Pressable>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    height: spacing.headerHeight,
    paddingHorizontal: spacing.pageMargin,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...typography.titleLg,
    color: colors.ink,
  },
  headerSpacer: {
    width: 38,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 8,
    paddingBottom: 110,
    gap: 14,
  },
  deliveryCard: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  deliveryLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  deliveryMeta: {
    flex: 1,
  },
  deliveryTitle: {
    ...typography.titleSm,
    color: colors.ink,
  },
  deliverySub: {
    ...typography.bodySm,
    color: colors.slate,
    ...tabularStyle,
  },
  changeLink: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.ink,
    textDecorationLine: 'underline',
  },
  savingsBanner: {
    backgroundColor: colors.emeraldTint,
    borderWidth: 1,
    borderColor: colors.emeraldBorder,
    borderRadius: radii.lg,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 2,
  },
  savingsBannerTitle: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 13.5,
    color: colors.emerald,
    ...tabularStyle,
  },
  savingsBannerSub: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    color: colors.slate,
  },
  card: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: 16,
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    ...typography.titleMd,
    color: colors.ink,
  },
  addMoreText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.emerald,
  },
  bagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 10,
  },
  bagDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.outline,
  },
  bagLeft: {
    flex: 1,
    gap: 2,
  },
  bagName: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.ink,
  },
  bagOptions: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11.5,
    color: colors.slate,
  },
  bagStrike: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    color: colors.muted,
    textDecorationLine: 'line-through',
    ...tabularStyle,
  },
  bagRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepper: {
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.ink,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    gap: 8,
  },
  stepperQty: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 13,
    color: colors.onInk,
    ...tabularStyle,
  },
  bagPrice: {
    ...typography.priceMd,
    color: colors.emerald,
    minWidth: 44,
    textAlign: 'right',
    ...tabularStyle,
  },
  billRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  billLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    color: colors.slate,
  },
  billValue: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.emerald,
    ...tabularStyle,
  },
  dashedDivider: {
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderTopColor: colors.outline,
    marginVertical: 2,
  },
  billTotalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toPayLabel: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 16,
    color: colors.ink,
  },
  toPayValue: {
    ...typography.priceLg,
    color: colors.emerald,
    ...tabularStyle,
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surfaceContainer,
    borderTopWidth: 1,
    borderTopColor: colors.outline,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 12,
  },
  checkoutBtn: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingHorizontal: 18,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  checkoutBtnText: {
    ...typography.labelLg,
    color: colors.onPrimary,
  },
  checkoutBtnPrice: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 15,
    color: colors.onPrimary,
    ...tabularStyle,
  },
  btnPressed: {
    transform: [{ scale: 0.985 }],
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: 12,
  },
  emptyIconBox: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    ...typography.headlineMd,
    color: colors.ink,
  },
  emptySub: {
    ...typography.bodyMd,
    color: colors.slate,
    textAlign: 'center',
  },
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingHorizontal: 24,
    paddingVertical: 14,
    marginTop: 6,
  },
  primaryBtnFull: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 15,
    alignItems: 'center',
  },
  primaryBtnText: {
    ...typography.labelLg,
    color: colors.onPrimary,
  },

  // Auth Sheets (29 & 30)
  sheetBackdrop: {
    flex: 1,
    backgroundColor: colors.scrim,
    justifyContent: 'flex-end',
  },
  authSheet: {
    backgroundColor: colors.surfaceContainer,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 20,
    gap: 16,
  },
  authHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  authHeaderText: {
    flex: 1,
    gap: 4,
  },
  stepLabel: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 11.5,
    letterSpacing: 0.4,
    color: colors.emerald,
  },
  authTitle: {
    ...typography.headlineMd,
    color: colors.ink,
  },
  authSub: {
    ...typography.bodySm,
    color: colors.slate,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.ink,
  },
  phoneInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderColor: colors.ink,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    height: 50,
    backgroundColor: colors.surfaceContainer,
  },
  prefix: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 15,
    color: colors.ink,
    ...tabularStyle,
  },
  phoneInput: {
    flex: 1,
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.ink,
    ...tabularStyle,
  },
  legalNote: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11.5,
    color: colors.slate,
    textAlign: 'center',
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    position: 'relative',
  },
  otpBox: {
    flex: 1,
    height: 56,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceContainer,
  },
  otpChar: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 22,
    color: colors.ink,
    ...tabularStyle,
  },
  otpOverlayInput: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.01,
  },
  resendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resendText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12.5,
    color: colors.slate,
    ...tabularStyle,
  },
});
