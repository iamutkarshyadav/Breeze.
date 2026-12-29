import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { StickerBadge } from '@/components/StickerBadge';
import { useCartStore, useUiStore } from '@/store';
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
 * Screen 28: Replace Cart Confirmation Modal
 */
export function ReplaceCartModal() {
  const pendingReplace = useCartStore((s) => s.pendingReplace);
  const currentKitchen = useCartStore((s) => s.kitchenName);
  const items = useCartStore((s) => s.items);
  const getBillBreakdown = useCartStore((s) => s.getBillBreakdown);
  const confirmReplaceCart = useCartStore((s) => s.confirmReplaceCart);
  const cancelReplaceCart = useCartStore((s) => s.cancelReplaceCart);
  const showToast = useUiStore((s) => s.showToast);

  if (!pendingReplace) return null;

  const nextKitchen = pendingReplace.dish.kitchenName;
  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  const bill = getBillBreakdown();

  const handleReplace = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    confirmReplaceCart();
    showToast(`Started new bag from ${nextKitchen}`);
  };

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={cancelReplaceCart}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <StickerBadge
            label="ONE KITCHEN AT A TIME"
            variant="saffron"
            tiltDeg={-2}
          />
          <Text style={styles.title}>Replace items in your bag?</Text>
          <Text style={styles.body}>
            Your bag currently has items from{' '}
            <Text style={styles.bold}>{currentKitchen}</Text>. Adding from{' '}
            <Text style={styles.bold}>{nextKitchen}</Text> will clear your
            current bag.
          </Text>

          <View style={styles.summaryBox}>
            <View style={styles.summaryLeft}>
              <Text style={styles.summaryTitle}>Current bag</Text>
              <Text style={styles.summarySub}>
                {count} {count === 1 ? 'item' : 'items'} from {currentKitchen}
              </Text>
            </View>
            <Text style={styles.summaryPrice}>
              {formatRupees(bill.grandTotal)}
            </Text>
          </View>

          <View style={styles.actions}>
            <Pressable
              onPress={cancelReplaceCart}
              style={({ pressed }) => [
                styles.secondaryBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.secondaryText}>Keep Bag</Text>
            </Pressable>

            <Pressable
              onPress={handleReplace}
              style={({ pressed }) => [
                styles.primaryBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.primaryText}>Replace</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.scrim,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  card: {
    width: '100%',
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: 20,
    gap: 12,
  },
  title: {
    ...typography.headlineMd,
    color: colors.ink,
    marginTop: 2,
  },
  body: {
    ...typography.bodyMd,
    color: colors.slate,
    lineHeight: 21,
  },
  bold: {
    fontFamily: fonts.bodyBold,
    color: colors.ink,
  },
  summaryBox: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  summaryLeft: {
    flex: 1,
  },
  summaryTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 13.5,
    color: colors.ink,
  },
  summarySub: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    color: colors.slate,
  },
  summaryPrice: {
    ...typography.priceMd,
    color: colors.emerald,
    ...tabularStyle,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radii.md,
    paddingVertical: 13,
    alignItems: 'center',
  },
  secondaryText: {
    ...typography.labelLg,
    color: colors.ink,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 13,
    alignItems: 'center',
  },
  primaryText: {
    ...typography.labelLg,
    color: colors.onPrimary,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
});
