import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WindCanvas } from '@/components/WindCanvas';
import { orderService } from '@/services';
import {
  useAuthStore,
  useCartStore,
  useLocationStore,
  useOrderStore,
} from '@/store';
import type { OrderRecord } from '@/types';
import {
  colors,
  fonts,
  formatRupees,
  radii,
  spacing,
  tabularStyle,
  typography,
} from '@/theme/tokens';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const APP_LABEL: Record<string, string> = {
  gpay: 'Google Pay',
  phonepe: 'PhonePe',
  paytm: 'Paytm UPI',
  cred: 'CRED UPI',
  bhim: 'BHIM UPI',
  custom: 'UPI',
};

/**
 * Screen 33: UPI Approval Waiting Screen (with subtle wind canvas + smooth progress ring)
 */
export default function UpiWaitingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const items = useCartStore((s) => s.items);
  const kitchenId = useCartStore((s) => s.kitchenId);
  const kitchenName = useCartStore((s) => s.kitchenName);
  const getBillBreakdown = useCartStore((s) => s.getBillBreakdown);
  const clearCart = useCartStore((s) => s.clearCart);

  const selectedAddressId = useLocationStore((s) => s.selectedAddressId);
  const savedAddresses = useLocationStore((s) => s.savedAddresses);
  const selectedPin = useLocationStore((s) => s.selectedPin);
  const selectedUpiApp = useOrderStore((s) => s.selectedUpiApp);
  const customUpiHandle = useOrderStore((s) => s.customUpiHandle);
  const placeOrder = useOrderStore((s) => s.placeOrder);
  const recordOrderSavings = useAuthStore((s) => s.recordOrderSavings);

  const bill = getBillBreakdown();
  const appName = APP_LABEL[selectedUpiApp] ?? 'Google Pay';

  const [secondsLeft, setSecondsLeft] = useState(282);
  const ringProgress = useSharedValue(0);

  const finishOrder = async () => {
    const address =
      savedAddresses.find((a) => a.id === selectedAddressId) ??
      savedAddresses[0];
    const orderNum = Math.floor(4830 + Math.random() * 500);
    const newOrder: OrderRecord = {
      id: `ord-${Date.now()}`,
      displayCode: `BRZ-${orderNum}`,
      kitchenId: kitchenId ?? 'k-udupi',
      kitchenName: kitchenName ?? 'Udupi Pantry',
      kitchenArea: selectedPin.areaName,
      items: items.map((i) => ({ ...i })),
      bill: { ...bill },
      address,
      paymentMethod: `UPI · ${appName}`,
      upiHandle: customUpiHandle || 'utkarsh@okicici',
      stage: 'confirmed',
      etaMinutes: 24,
      deliveryPin: String(Math.floor(1000 + Math.random() * 8999)),
      riderName: 'Karthik N.',
      riderPhoneMasked: '+91 98XXX XX412',
      riderVehicle: 'KA 03 EV 2219',
      leaveAtGate: false,
      createdAt: new Date().toISOString(),
      invoiceNumber: `INV-BRZ-2026-${orderNum}`,
    };

    const created = await orderService.createOrder(newOrder);
    placeOrder(created);
    recordOrderSavings(bill.totalSavings);
    clearCart();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    router.replace(`/order/confirmed/${created.id}`);
  };

  useEffect(() => {
    ringProgress.value = withTiming(1, {
      duration: 2800,
      easing: Easing.out(Easing.cubic),
    });

    const countdown = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);

    const completeTimer = setTimeout(() => {
      finishOrder();
    }, 2800);

    return () => {
      clearInterval(countdown);
      clearTimeout(completeTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const radius = 34;
  const circumference = 2 * Math.PI * radius;

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - ringProgress.value),
  }));

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <View style={styles.root}>
      <WindCanvas intensity="subtle" />

      <View
        style={[
          styles.safeInner,
          {
            paddingTop: Math.max(insets.top, 12) + 6,
            paddingBottom: Math.max(insets.bottom, 16) + 12,
          },
        ]}
      >
        <View style={styles.topRow}>
          <Text style={styles.brand}>Breeze.</Text>
          <Pressable
            onPress={() => router.back()}
            style={styles.cancelBtn}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </View>

        <View style={styles.centerCard}>
          <View style={styles.ringWrap}>
            <Svg width={84} height={84} viewBox="0 0 84 84">
              <Circle
                cx={42}
                cy={42}
                r={radius}
                stroke={colors.emeraldBorder}
                strokeWidth={4}
                fill={colors.emeraldTint}
              />
              <AnimatedCircle
                cx={42}
                cy={42}
                r={radius}
                stroke={colors.emerald}
                strokeWidth={4}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={circumference}
                animatedProps={animatedProps}
                rotation={-90}
                origin="42, 42"
              />
            </Svg>
            <View style={styles.ringIconOverlay}>
              <MaterialIcons
                name="account-balance-wallet"
                size={24}
                color={colors.emerald}
              />
            </View>
          </View>

          <Text style={styles.amount}>
            {formatRupees(bill.grandTotal > 0 ? bill.grandTotal : 185)}
          </Text>
          <Text style={styles.heading}>Approve in {appName}</Text>
          <Text style={styles.desc}>
            Open your {appName} app and approve the payment request from Breeze.
          </Text>

          <View style={styles.timerRow}>
            <Text style={styles.timerLabel}>Request expires in</Text>
            <Text style={styles.timerValue}>
              {mins}:{secs}
            </Text>
          </View>
        </View>

        <Text style={styles.footerNote}>
          Do not press back while your UPI app completes the payment.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  safeInner: {
    flex: 1,
    paddingHorizontal: spacing.pageMargin,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    fontFamily: fonts.displayExtraBold,
    fontSize: 22,
    color: colors.ink,
    letterSpacing: -0.4,
  },
  cancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  cancelText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.ink,
  },
  centerCard: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.outline,
    paddingHorizontal: 22,
    paddingVertical: 28,
    alignItems: 'center',
    gap: 10,
  },
  ringWrap: {
    width: 84,
    height: 84,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  ringIconOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  amount: {
    ...typography.priceLg,
    color: colors.emerald,
    ...tabularStyle,
  },
  heading: {
    ...typography.headlineMd,
    color: colors.ink,
    textAlign: 'center',
  },
  desc: {
    ...typography.bodyMd,
    color: colors.slate,
    textAlign: 'center',
    lineHeight: 20,
  },
  timerRow: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.outline,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  timerLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    color: colors.slate,
  },
  timerValue: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 14,
    color: colors.ink,
    ...tabularStyle,
  },
  footerNote: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    color: colors.slate,
    textAlign: 'center',
  },
});
