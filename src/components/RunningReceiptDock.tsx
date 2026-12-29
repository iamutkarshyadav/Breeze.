import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { MaterialIcons } from '@expo/vector-icons';
import { useCartStore } from '@/store';
import {
  colors,
  fonts,
  formatRupees,
  radii,
  spacing,
  tabularStyle,
} from '@/theme/tokens';

interface RunningReceiptDockProps {
  bottomOffset?: number;
}

export function RunningReceiptDock({ bottomOffset = 0 }: RunningReceiptDockProps) {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const kitchenName = useCartStore((s) => s.kitchenName);
  const getBillBreakdown = useCartStore((s) => s.getBillBreakdown);

  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  if (count === 0) return null;

  const bill = getBillBreakdown();
  const shortNames = items
    .slice(0, 2)
    .map((i) => i.name.split(' ').slice(-1)[0])
    .join(' + ');

  const handleOpenCart = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    router.push('/cart');
  };

  return (
    <Animated.View
      entering={SlideInDown.springify().damping(22).stiffness(240)}
      exiting={SlideOutDown.duration(150)}
      style={[styles.dock, { bottom: bottomOffset }]}
    >
      <Pressable
        onPress={handleOpenCart}
        style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
      >
        <View style={styles.left}>
          <View style={styles.topRow}>
            <Text style={styles.itemSummary} numberOfLines={1}>
              {count} {count === 1 ? 'item' : 'items'} · {shortNames}
            </Text>
            <View style={styles.zeroFeePill}>
              <Text style={styles.zeroFeeText}>₹0 extra fees</Text>
            </View>
          </View>
          <Text style={styles.kitchenSub} numberOfLines={1}>
            {kitchenName ?? 'Your kitchen'} · Tap to review bill
          </Text>
        </View>

        <View style={styles.right}>
          <Text style={styles.total}>{formatRupees(bill.grandTotal)}</Text>
          <MaterialIcons name="chevron-right" size={20} color={colors.ink} />
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: colors.surfaceContainer,
    borderTopWidth: 2,
    borderStyle: 'dashed',
    borderTopColor: colors.ink,
    zIndex: 50,
  },
  pressable: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: spacing.pageMargin,
    paddingVertical: 12,
  },
  pressed: {
    backgroundColor: colors.surface,
  },
  left: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'nowrap',
  },
  itemSummary: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.ink,
    flexShrink: 1,
    ...tabularStyle,
  },
  zeroFeePill: {
    backgroundColor: colors.emeraldTint,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.sm,
  },
  zeroFeeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    color: colors.emerald,
  },
  kitchenSub: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    color: colors.slate,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  total: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 16,
    color: colors.emerald,
    ...tabularStyle,
  },
});
