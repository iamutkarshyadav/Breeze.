import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IMAGES } from '@/assets';
import { DishCard } from '@/components/DishCard';
import { RunningReceiptDock } from '@/components/RunningReceiptDock';
import { StickerBadge } from '@/components/StickerBadge';
import { MOCK_DISHES } from '@/data/mockData';
import { useCartStore } from '@/store';
import type { Dish } from '@/types';
import { colors, fonts, radii, spacing, typography } from '@/theme/tokens';

const NIGHT_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'Rolls', label: 'Rolls' },
  { id: 'Biryani', label: 'Biryani' },
  { id: 'veg', label: 'Pure Veg' },
];

/**
 * Screen 15: Late-Night Cravings Feed (Zero night surge)
 */
export default function LateNightScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const cartCount = useCartStore((s) =>
    s.items.reduce((sum, i) => sum + i.quantity, 0)
  );
  const [filter, setFilter] = useState('all');

  const dishes = useMemo(() => {
    let list = MOCK_DISHES.filter((d) => d.isLateNight || d.price <= 99);
    if (filter === 'veg') list = list.filter((d) => d.isVeg);
    else if (filter !== 'all') list = list.filter((d) => d.category === filter);
    return list;
  }, [filter]);

  const pairs = useMemo(() => {
    const out: Dish[][] = [];
    for (let i = 0; i < dishes.length; i += 2) {
      out.push(dishes.slice(i, i + 2));
    }
    return out;
  }, [dishes]);

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 8) }]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backCircle}
          accessibilityLabel="Back"
        >
          <MaterialIcons name="arrow-back" size={20} color={colors.ink} />
        </Pressable>
        <Text style={styles.headerTitle}>Late-Night Cravings</Text>
        <View style={styles.surgePill}>
          <Text style={styles.surgeText}>₹0 surge</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: cartCount > 0 ? 110 : 32 },
        ]}
      >
        <View style={styles.banner}>
          <View style={styles.bannerTop}>
            <View style={styles.bannerCopy}>
              <StickerBadge label="11 PM – 3 AM" variant="saffron" tiltDeg={-2} />
              <Text style={styles.bannerHeadline}>
                Up late? Zero{'\n'}night surge.
              </Text>
            </View>
            <Image
              source={IMAGES.hero_late_night_roll}
              style={styles.bannerImg}
              contentFit="cover"
            />
          </View>

          <View style={styles.filterStrip}>
            {NIGHT_FILTERS.map((item) => {
              const active = filter === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
                      () => {}
                    );
                    setFilter(item.id);
                  }}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.gridWrap}>
          {pairs.map((pair, idx) => (
            <View key={`ln-${idx}`} style={styles.gridRow}>
              {pair.map((dish) => (
                <DishCard
                  key={dish.id}
                  dish={dish}
                  onPress={(d) => router.push(`/kitchen/${d.kitchenId}`)}
                />
              ))}
              {pair.length === 1 && <View style={styles.gridSpacer} />}
            </View>
          ))}
        </View>
      </ScrollView>

      <RunningReceiptDock bottomOffset={0} />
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
  backCircle: {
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
  surgePill: {
    backgroundColor: colors.emeraldTint,
    borderRadius: radii.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  surgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.emerald,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 8,
    gap: 16,
  },
  banner: {
    borderRadius: radii.xl,
    backgroundColor: colors.ink,
    borderWidth: 1,
    borderColor: colors.ink,
    overflow: 'hidden',
  },
  bannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 16,
  },
  bannerCopy: {
    flex: 1,
    gap: 10,
  },
  bannerHeadline: {
    fontFamily: fonts.displayExtraBold,
    fontSize: 26,
    lineHeight: 29,
    letterSpacing: -0.5,
    color: colors.onInk,
  },
  bannerImg: {
    width: 96,
    height: 96,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  filterStrip: {
    backgroundColor: colors.surfaceContainer,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: colors.outline,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  chipActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  chipText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.slate,
  },
  chipTextActive: {
    color: colors.onInk,
  },
  gridWrap: {
    gap: spacing.md,
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  gridSpacer: {
    flex: 1,
  },
});
