import React from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StickerBadge } from '@/components/StickerBadge';
import { useOrderStore } from '@/store';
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
 * Screen 34: Order Confirmed
 * Copy guardrail: "₹145 saved." with subline "₹145 is still with you."
 */
export default function OrderConfirmedScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const order = useOrderStore((s) =>
    s.orders.find((o) => o.id === id) ?? s.orders[0]
  );

  const savedDisplay =
    order && order.bill.totalSavings > 0 ? order.bill.totalSavings : 145;
  const savedLabel = formatRupees(savedDisplay);

  const handleShareReceipt = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    try {
      await Share.share({
        message: `Just ordered from ${order.kitchenName} on Breeze. — ${savedLabel} saved. Zero platform tax, zero bag fee. ${savedLabel} is still with me.`,
      });
    } catch {
      // User dismissed share sheet
    }
  };

  return (
    <View
      style={[
        styles.root,
        {
          paddingTop: Math.max(insets.top, 12) + 8,
          paddingBottom: Math.max(insets.bottom, 16) + 12,
        },
      ]}
    >
      <View style={styles.topRow}>
        <Text style={styles.brand}>Breeze.</Text>
        <Text style={styles.orderCode}>Order #{order.displayCode}</Text>
      </View>

      <View style={styles.center}>
        <Animated.View
          entering={ZoomIn.springify().damping(16).stiffness(200)}
          style={styles.checkCircle}
        >
          <MaterialIcons name="check" size={34} color={colors.onInk} />
        </Animated.View>

        <StickerBadge
          label="ORDER CONFIRMED"
          variant="saffron"
          tiltDeg={-2}
          style={styles.sticker}
        />

        <Animated.Text
          entering={FadeInUp.delay(100).duration(280)}
          style={styles.savedHeadline}
        >
          {savedLabel} saved.
        </Animated.Text>

        <Text style={styles.savedSub}>
          {savedLabel} is still with you. {order.kitchenName} has started
          preparing your food.
        </Text>

        {/* Shareable Receipt Card */}
        <View style={styles.receiptCard}>
          <View style={styles.receiptRow}>
            <Text style={styles.receiptLabel}>Estimated Arrival</Text>
            <Text style={styles.receiptValue}>
              {order.etaMinutes || 18} mins
            </Text>
          </View>
          <View style={styles.receiptRow}>
            <Text style={styles.receiptLabel}>Delivering to</Text>
            <Text style={styles.receiptValue} numberOfLines={1}>
              {order.address.flatBuilding.split(',')[0]}
            </Text>
          </View>

          <View style={styles.dashedRule} />

          <View style={styles.receiptRow}>
            <Text style={styles.receiptLabel}>Paid via {order.paymentMethod.replace('UPI · ', '')}</Text>
            <Text style={styles.receiptEmerald}>
              {formatRupees(order.bill.grandTotal)}
            </Text>
          </View>

          <Pressable onPress={handleShareReceipt} style={styles.shareBtn}>
            <MaterialIcons name="ios-share" size={16} color={colors.ink} />
            <Text style={styles.shareBtnText}>Share Receipt</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.bottomActions}>
        <Pressable
          onPress={() => router.replace(`/order/track/${order.id}`)}
          style={styles.primaryBtn}
        >
          <Text style={styles.primaryBtnText}>Track Delivery</Text>
        </Pressable>
        <Pressable
          onPress={() => router.replace('/(tabs)/home')}
          style={styles.secondaryBtn}
        >
          <Text style={styles.secondaryBtnText}>Back to Home</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface,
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
  },
  orderCode: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.slate,
    ...tabularStyle,
  },
  center: {
    alignItems: 'center',
    gap: 12,
  },
  checkCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.emerald,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  sticker: {
    alignSelf: 'center',
  },
  savedHeadline: {
    fontFamily: fonts.displayExtraBold,
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -0.6,
    color: colors.emerald,
    textAlign: 'center',
    ...tabularStyle,
  },
  savedSub: {
    ...typography.bodyMd,
    color: colors.slate,
    textAlign: 'center',
    paddingHorizontal: 8,
    lineHeight: 20,
  },
  receiptCard: {
    width: '100%',
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: 16,
    gap: 10,
    marginTop: 10,
  },
  receiptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  receiptLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: 13.5,
    color: colors.slate,
  },
  receiptValue: {
    fontFamily: fonts.bodyBold,
    fontSize: 13.5,
    color: colors.ink,
    flexShrink: 1,
    textAlign: 'right',
    ...tabularStyle,
  },
  dashedRule: {
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderTopColor: colors.outline,
    marginVertical: 2,
  },
  receiptEmerald: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 15,
    color: colors.emerald,
    ...tabularStyle,
  },
  shareBtn: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radii.md,
    paddingVertical: 10,
  },
  shareBtnText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.ink,
  },
  bottomActions: {
    gap: 10,
  },
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 15,
    alignItems: 'center',
  },
  primaryBtnText: {
    ...typography.labelLg,
    color: colors.onPrimary,
  },
  secondaryBtn: {
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radii.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryBtnText: {
    ...typography.labelLg,
    color: colors.ink,
  },
});
