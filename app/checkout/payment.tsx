import React from 'react';
import {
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
import { useCartStore, useOrderStore } from '@/store';
import type { UpiAppId } from '@/types';
import {
  colors,
  fonts,
  formatRupees,
  radii,
  spacing,
  tabularStyle,
  typography,
} from '@/theme/tokens';

const UPI_APPS: {
  id: UpiAppId;
  badge: string;
  name: string;
  sub: string;
}[] = [
  {
    id: 'gpay',
    badge: 'G',
    name: 'Google Pay',
    sub: 'Instant zero-fee UPI',
  },
  {
    id: 'phonepe',
    badge: 'P',
    name: 'PhonePe',
    sub: 'UPI ID or app switch',
  },
  {
    id: 'paytm',
    badge: 'T',
    name: 'Paytm UPI',
    sub: 'Fast direct approval',
  },
  {
    id: 'bhim',
    badge: 'B',
    name: 'BHIM / Other UPI ID',
    sub: 'Enter any VPA handle',
  },
];

/**
 * Screen 32: Payment Method — UPI ONLY (Strict zero card / zero fee bloat)
 */
export default function PaymentMethodScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const getBillBreakdown = useCartStore((s) => s.getBillBreakdown);
  const selectedUpiApp = useOrderStore((s) => s.selectedUpiApp);
  const setSelectedUpiApp = useOrderStore((s) => s.setSelectedUpiApp);
  const customUpiHandle = useOrderStore((s) => s.customUpiHandle);
  const setCustomUpiHandle = useOrderStore((s) => s.setCustomUpiHandle);

  const bill = getBillBreakdown();
  const chosenApp =
    UPI_APPS.find((a) => a.id === selectedUpiApp) ?? UPI_APPS[0];

  const handlePay = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    router.push('/checkout/upi-waiting');
  };

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 8) }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconCircle}>
          <MaterialIcons name="arrow-back" size={20} color={colors.ink} />
        </Pressable>
        <Text style={styles.headerTitle}>Payment</Text>
        <Text style={styles.headerAmount}>{formatRupees(bill.grandTotal)}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {/* Emerald Savings Header Strip */}
        <View style={styles.savingsStrip}>
          <Text style={styles.savingsText}>
            {formatRupees(bill.totalSavings)} saved on this order
          </Text>
          <Text style={styles.zeroTaxText}>ZERO APP TAX</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Pay via UPI only (₹0 gateway fee)</Text>
          <View style={styles.card}>
            {UPI_APPS.map((app, idx) => {
              const active = selectedUpiApp === app.id;
              return (
                <Pressable
                  key={app.id}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
                      () => {}
                    );
                    setSelectedUpiApp(app.id);
                  }}
                  style={[styles.upiRow, idx > 0 && styles.rowDivider]}
                >
                  <View style={styles.appBadge}>
                    <Text style={styles.appBadgeText}>{app.badge}</Text>
                  </View>
                  <View style={styles.appMeta}>
                    <Text style={styles.appName}>{app.name}</Text>
                    <Text
                      style={[
                        styles.appSub,
                        idx === 0 && styles.appSubEmerald,
                      ]}
                    >
                      {app.sub}
                    </Text>
                  </View>
                  <View
                    style={[styles.radioOuter, active && styles.radioOuterActive]}
                  >
                    {active && <View style={styles.radioInner} />}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        {selectedUpiApp === 'bhim' && (
          <View style={styles.vpaCard}>
            <Text style={styles.vpaLabel}>Enter UPI ID (VPA)</Text>
            <TextInput
              value={customUpiHandle}
              onChangeText={setCustomUpiHandle}
              placeholder="name@okicici"
              placeholderTextColor={colors.muted}
              autoCapitalize="none"
              style={styles.vpaInput}
            />
          </View>
        )}

        <View style={styles.whyUpiBox}>
          <Text style={styles.whyTitle}>Why UPI only?</Text>
          <Text style={styles.whyBody}>
            Card gateways charge 2%+ per order — which ends up as hidden
            platform fees on your bill. UPI keeps Breeze. at ₹0 extra fees.
          </Text>
        </View>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom, 14) },
        ]}
      >
        <Pressable
          onPress={handlePay}
          style={({ pressed }) => [
            styles.payBtn,
            pressed && styles.btnPressed,
          ]}
        >
          <Text style={styles.payBtnText}>
            Pay {formatRupees(bill.grandTotal)} via {chosenApp.name}
          </Text>
        </Pressable>
      </View>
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
    gap: 12,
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
    flex: 1,
  },
  headerAmount: {
    ...typography.priceMd,
    color: colors.emerald,
    ...tabularStyle,
  },
  body: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 10,
    paddingBottom: 110,
    gap: 18,
  },
  savingsStrip: {
    backgroundColor: colors.emeraldTint,
    borderWidth: 1,
    borderColor: colors.emeraldBorder,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  savingsText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.emerald,
    ...tabularStyle,
  },
  zeroTaxText: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 11,
    color: colors.emerald,
    letterSpacing: 0.3,
  },
  section: {
    gap: 8,
  },
  sectionLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.slate,
  },
  card: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    overflow: 'hidden',
  },
  upiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.outline,
  },
  appBadge: {
    width: 36,
    height: 36,
    borderRadius: radii.default,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appBadgeText: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 15,
    color: colors.ink,
  },
  appMeta: {
    flex: 1,
  },
  appName: {
    fontFamily: fonts.bodyBold,
    fontSize: 14.5,
    color: colors.ink,
  },
  appSub: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    color: colors.slate,
  },
  appSubEmerald: {
    color: colors.emerald,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: {
    borderColor: colors.primary,
  },
  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
    backgroundColor: colors.primary,
  },
  vpaCard: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.ink,
    padding: 14,
    gap: 8,
  },
  vpaLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.ink,
  },
  vpaInput: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 14,
    color: colors.ink,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.surface,
  },
  whyUpiBox: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: 14,
    gap: 4,
  },
  whyTitle: {
    ...typography.titleSm,
    color: colors.ink,
  },
  whyBody: {
    ...typography.bodySm,
    color: colors.slate,
    lineHeight: 18,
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
  payBtn: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 15,
    alignItems: 'center',
  },
  payBtnText: {
    ...typography.labelLg,
    color: colors.onPrimary,
    ...tabularStyle,
  },
  btnPressed: {
    transform: [{ scale: 0.985 }],
  },
});
