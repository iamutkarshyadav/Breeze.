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
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IMAGES } from '@/assets';
import { DishCard } from '@/components/DishCard';
import { HomeHeader } from '@/components/HomeHeader';
import { RunningReceiptDock } from '@/components/RunningReceiptDock';
import { StickerBadge } from '@/components/StickerBadge';
import { MOCK_DISHES } from '@/data/mockData';
import { useCartStore, useUiStore } from '@/store';
import type { Dish } from '@/types';
import {
  colors,
  fonts,
  formatRupees,
  radii,
  spacing,
  tabularStyle,
  typography,
} from '@/theme/tokens';

export type BudgetTier = 'under-99' | 'under-50' | 'under-30';

interface BudgetFeedViewProps {
  initialTier: BudgetTier;
  showBackButton?: boolean;
}

export function BudgetFeedView({
  initialTier,
  showBackButton = false,
}: BudgetFeedViewProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const addItem = useCartStore((s) => s.addItem);
  const showToast = useUiStore((s) => s.showToast);
  const cartCount = useCartStore((s) =>
    s.items.reduce((sum, i) => sum + i.quantity, 0)
  );

  const [tier, setTier] = useState<BudgetTier>(initialTier);
  const [subFilter, setSubFilter] = useState<string>('default');
  const [comboMode, setComboMode] = useState<'bites' | 'combos'>(
    initialTier === 'under-30' ? 'combos' : 'bites'
  );

  const maxPrice = tier === 'under-30' ? 30 : tier === 'under-50' ? 50 : 99;

  const filterChips = useMemo(() => {
    if (tier === 'under-50') {
      return [
        { id: 'default', label: 'Snacks' },
        { id: 'meals', label: 'Meals' },
        { id: 'veg', label: 'Pure Veg' },
      ];
    }
    if (tier === 'under-30') {
      return [
        { id: 'default', label: 'All Combos' },
        { id: 'veg', label: 'Pure Veg' },
        { id: 'under150', label: 'Under ₹150' },
      ];
    }
    return [
      { id: 'default', label: 'Quickest' },
      { id: 'veg', label: 'Pure Veg' },
      { id: 'rated', label: 'Highest Rated' },
    ];
  }, [tier]);

  const filteredDishes = useMemo(() => {
    let list = MOCK_DISHES.filter((d) => d.price <= maxPrice);
    if (subFilter === 'veg') list = list.filter((d) => d.isVeg);
    if (subFilter === 'meals') list = list.filter((d) => d.prepMins >= 11);
    if (subFilter === 'default' && tier === 'under-99') {
      list = [...list].sort((a, b) => a.prepMins - b.prepMins);
    }
    if (subFilter === 'rated') {
      list = [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [maxPrice, subFilter, tier]);

  const comboDishes = useMemo(() => {
    let list = MOCK_DISHES.filter((d) => d.isCombo || d.price >= 85);
    if (subFilter === 'veg') list = list.filter((d) => d.isVeg);
    if (subFilter === 'under150') list = list.filter((d) => d.price <= 125);
    return list.slice(0, 6);
  }, [subFilter]);

  const pairs = useMemo(() => {
    const out: Dish[][] = [];
    for (let i = 0; i < filteredDishes.length; i += 2) {
      out.push(filteredDishes.slice(i, i + 2));
    }
    return out;
  }, [filteredDishes]);

  const handleTierSwitch = (nextTier: BudgetTier) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setTier(nextTier);
    setSubFilter('default');
    if (nextTier === 'under-30') setComboMode('combos');
  };

  const handleAddSplit = (dish: Dish, qty: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    for (let i = 0; i < qty; i++) {
      const res = addItem(dish);
      if (res === 'conflict') return;
    }
    showToast(qty === 2 ? `Added ${dish.name} (x2 split)` : `Added ${dish.name}`);
  };

  const isDarkBanner = tier === 'under-50';

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 8) }]}>
      {showBackButton ? (
        <View style={styles.backHeader}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backCircle}
            accessibilityLabel="Go back"
          >
            <MaterialIcons name="arrow-back" size={20} color={colors.ink} />
          </Pressable>
          <Text style={styles.headerTitle}>
            {tier === 'under-50'
              ? 'Fifty Bucks'
              : tier === 'under-30'
              ? 'Till Payday'
              : 'Double Digits'}
          </Text>
          <StickerBadge
            label={
              tier === 'under-50'
                ? 'UNDER ₹50'
                : tier === 'under-30'
                ? 'SPLIT & SAVE'
                : 'UNDER ₹99'
            }
            variant="saffron"
            tiltDeg={-3}
          />
        </View>
      ) : (
        <HomeHeader />
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: cartCount > 0 ? 110 : 32 },
        ]}
      >
        {/* Interactive Budget Banner Card (Screens 10, 11, 12) */}
        <Animated.View
          key={tier}
          entering={FadeIn.duration(180)}
          style={[
            styles.bannerCard,
            isDarkBanner ? styles.bannerCardDark : styles.bannerCardSaffron,
          ]}
        >
          <View style={styles.bannerTop}>
            {/* Segmented Rupee Pill Switcher */}
            {tier === 'under-30' ? (
              <View style={styles.pillTrackLight}>
                <Pressable
                  onPress={() => setComboMode('bites')}
                  style={[
                    styles.segPill,
                    comboMode === 'bites' && styles.segPillInk,
                  ]}
                >
                  <Text
                    style={[
                      styles.segPillText,
                      comboMode === 'bites' && styles.segPillTextWhite,
                    ]}
                  >
                    Under ₹30 Bites
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setComboMode('combos')}
                  style={[
                    styles.segPill,
                    comboMode === 'combos' && styles.segPillInk,
                  ]}
                >
                  <Text
                    style={[
                      styles.segPillText,
                      comboMode === 'combos' && styles.segPillTextWhite,
                    ]}
                  >
                    Split Combos
                  </Text>
                </Pressable>
              </View>
            ) : (
              <View
                style={
                  isDarkBanner ? styles.pillTrackDark : styles.pillTrackLight
                }
              >
                {(
                  [
                    { id: 'under-30', label: 'Under ₹30' },
                    { id: 'under-50', label: 'Under ₹50' },
                    { id: 'under-99', label: 'Under ₹99' },
                  ] as const
                ).map((item) => {
                  const active = tier === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => handleTierSwitch(item.id)}
                      style={[
                        styles.segPill,
                        active &&
                          (isDarkBanner ? styles.segPillSaffron : styles.segPillInk),
                      ]}
                    >
                      <Text
                        style={[
                          styles.segPillText,
                          isDarkBanner && !active && styles.segPillTextMutedLight,
                          active &&
                            (isDarkBanner
                              ? styles.segPillTextInk
                              : styles.segPillTextWhite),
                        ]}
                      >
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}

            <View style={styles.bannerBodyRow}>
              <View style={styles.bannerCopy}>
                <StickerBadge
                  label={tier === 'under-50' ? 'FIFTY BUCKS' : 'NO APP TAX'}
                  variant={tier === 'under-50' ? 'saffron' : 'ink'}
                  tiltDeg={-2}
                />
                <Text
                  style={[
                    styles.bannerHeadline,
                    isDarkBanner && styles.bannerHeadlineLight,
                  ]}
                >
                  {tier === 'under-50'
                    ? 'Real plates\nunder ₹50.'
                    : tier === 'under-30'
                    ? 'Full plates.\nLight bills.'
                    : 'Eat well. Spend\ndouble digits.'}
                </Text>
              </View>

              {tier === 'under-50' ? (
                <View style={styles.dualCircles}>
                  <Image
                    source={IMAGES.idli_vada}
                    style={styles.dualCircleImg}
                    contentFit="cover"
                  />
                  <Image
                    source={IMAGES.masala_dosa}
                    style={[styles.dualCircleImg, styles.dualCircleOverlap]}
                    contentFit="cover"
                  />
                </View>
              ) : (
                <Image
                  source={
                    tier === 'under-30' ? IMAGES.dal_thali : IMAGES.paneer_roll
                  }
                  style={styles.bannerSquareImg}
                  contentFit="cover"
                />
              )}
            </View>
          </View>

          {/* Bottom White Filter Chip Strip */}
          <View style={styles.filterStrip}>
            {filterChips.map((chip) => {
              const active = subFilter === chip.id;
              return (
                <Pressable
                  key={chip.id}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
                      () => {}
                    );
                    setSubFilter(chip.id);
                  }}
                  style={[
                    styles.filterChip,
                    active && styles.filterChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      active && styles.filterChipTextActive,
                    ]}
                  >
                    {chip.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Animated.View>

        {/* Tier Content */}
        {tier === 'under-30' && comboMode === 'combos' ? (
          <View style={styles.comboList}>
            {comboDishes.map((dish) => {
              const soloTotal = dish.price;
              const splitEach = Math.max(29, Math.round(dish.price * 0.74));
              return (
                <View key={dish.id} style={styles.comboCard}>
                  <Pressable
                    onPress={() => router.push(`/kitchen/${dish.kitchenId}`)}
                    style={styles.comboTop}
                  >
                    <Image
                      source={IMAGES[dish.imageKey]}
                      style={styles.comboImg}
                      contentFit="cover"
                    />
                    <View style={styles.comboMeta}>
                      <Text style={styles.comboName} numberOfLines={1}>
                        {dish.name}
                      </Text>
                      <Text style={styles.comboKitchen} numberOfLines={1}>
                        {dish.kitchenName} · {dish.prepMins} min
                      </Text>
                      <Text style={styles.comboElsewhere}>
                        Elsewhere {formatRupees(dish.elsewherePrice)}
                      </Text>
                    </View>
                  </Pressable>

                  <View style={styles.splitRow}>
                    <Pressable
                      onPress={() => handleAddSplit(dish, 1)}
                      style={styles.splitCell}
                    >
                      <View>
                        <Text style={styles.splitLabel}>Solo</Text>
                        <Text style={styles.splitPrice}>
                          {formatRupees(soloTotal)} total
                        </Text>
                      </View>
                      <View style={styles.splitPlusOrange}>
                        <MaterialIcons name="add" size={20} color={colors.ink} />
                      </View>
                    </Pressable>

                    <Pressable
                      onPress={() => handleAddSplit(dish, 2)}
                      style={[styles.splitCell, styles.splitCellRight]}
                    >
                      <View>
                        <Text style={styles.splitLabel}>Split x2</Text>
                        <Text style={styles.splitPrice}>
                          {formatRupees(splitEach)} each
                        </Text>
                      </View>
                      <View style={styles.splitPlusInk}>
                        <MaterialIcons
                          name="add"
                          size={20}
                          color={colors.onInk}
                        />
                      </View>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          <View style={styles.gridWrap}>
            {pairs.map((pair, idx) => (
              <View key={`b-row-${idx}`} style={styles.gridRow}>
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
        )}

        {/* Quick jump back to Under ₹30 / ₹50 / ₹99 when inside Under ₹30 */}
        {tier === 'under-30' && (
          <Pressable
            onPress={() => handleTierSwitch('under-99')}
            style={styles.backAllBtn}
          >
            <Text style={styles.backAllText}>Browse all dishes under ₹99</Text>
          </Pressable>
        )}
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
  backHeader: {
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
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 8,
    gap: 16,
  },
  bannerCard: {
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.ink,
    overflow: 'hidden',
  },
  bannerCardSaffron: {
    backgroundColor: colors.saffron,
  },
  bannerCardDark: {
    backgroundColor: colors.ink,
  },
  bannerTop: {
    padding: 16,
    gap: 14,
  },
  pillTrackLight: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.ink,
    padding: 3,
    gap: 2,
  },
  pillTrackDark: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    backgroundColor: '#27272A',
    borderRadius: radii.full,
    padding: 3,
    gap: 2,
  },
  segPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radii.full,
  },
  segPillInk: {
    backgroundColor: colors.ink,
  },
  segPillSaffron: {
    backgroundColor: colors.saffron,
  },
  segPillText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.ink,
  },
  segPillTextWhite: {
    color: colors.onInk,
  },
  segPillTextInk: {
    color: colors.ink,
  },
  segPillTextMutedLight: {
    color: '#E4E4E7',
  },
  bannerBodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  bannerCopy: {
    flex: 1,
    gap: 8,
  },
  bannerHeadline: {
    fontFamily: fonts.displayExtraBold,
    fontSize: 25,
    lineHeight: 28,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  bannerHeadlineLight: {
    color: colors.onInk,
  },
  bannerSquareImg: {
    width: 96,
    height: 96,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: 'rgba(17,17,17,0.18)',
  },
  dualCircles: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dualCircleImg: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    borderColor: colors.onInk,
  },
  dualCircleOverlap: {
    marginLeft: -18,
  },
  filterStrip: {
    backgroundColor: colors.surfaceContainer,
    borderTopWidth: 1,
    borderTopColor: colors.outline,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  filterChipActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  filterChipText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.slate,
  },
  filterChipTextActive: {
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
  comboList: {
    gap: spacing.md,
  },
  comboCard: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    overflow: 'hidden',
  },
  comboTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
  },
  comboImg: {
    width: 72,
    height: 72,
    borderRadius: radii.md,
  },
  comboMeta: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  comboName: {
    ...typography.titleMd,
    color: colors.ink,
  },
  comboKitchen: {
    ...typography.bodySm,
    color: colors.slate,
  },
  comboElsewhere: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 12,
    color: colors.muted,
    textDecorationLine: 'line-through',
    ...tabularStyle,
  },
  splitRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.outline,
  },
  splitCell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: colors.surfaceContainer,
  },
  splitCellRight: {
    borderLeftWidth: 1,
    borderStyle: 'dashed',
    borderLeftColor: colors.outline,
    backgroundColor: colors.emeraldTint,
  },
  splitLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.slate,
  },
  splitPrice: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 14,
    color: colors.emerald,
    ...tabularStyle,
  },
  splitPlusOrange: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splitPlusInk: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backAllBtn: {
    borderWidth: 1,
    borderColor: colors.ink,
    borderRadius: radii.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  backAllText: {
    ...typography.labelSm,
    color: colors.ink,
  },
});
