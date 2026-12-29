import React, { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IMAGES } from '@/assets';
import { DishCard } from '@/components/DishCard';
import { HeroStage3x4 } from '@/components/HeroStage3x4';
import { HomeHeader } from '@/components/HomeHeader';
import { RunningReceiptDock } from '@/components/RunningReceiptDock';
import { StickerBadge } from '@/components/StickerBadge';
import {
  CRAVING_DECK_DISHES,
  CRUSH_BILL_PEEL_DISH,
  MOCK_DISHES,
  MOCK_KITCHENS,
} from '@/data/mockData';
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

const QUICK_CATEGORIES = [
  { id: 'tiffin', label: 'Tiffin', stamp: 'FROM ₹30', imageKey: 'idli_vada' as const, route: '/budget/under-30' },
  { id: 'dosas', label: 'Dosas', stamp: 'FROM ₹49', imageKey: 'masala_dosa' as const, route: '/budget/under-50' },
  { id: 'rolls', label: 'Rolls', stamp: 'FROM ₹79', imageKey: 'paneer_roll' as const, route: '/search?q=Roll' },
];

const MOOD_TILES = [
  { id: 'm-30', title: 'Under ₹30', sub: 'Quick bites', imageKey: 'dal_thali' as const, route: '/budget/under-30' },
  { id: 'm-50', title: 'Fifty Bucks', sub: 'Under ₹50', imageKey: 'idli_vada' as const, route: '/budget/under-50' },
  { id: 'm-night', title: 'Late Night', sub: 'No night surge', imageKey: 'hero_late_night_roll' as const, route: '/late-night' },
  { id: 'm-map', title: 'City Plate', sub: 'Food map', imageKey: 'map_indiranagar' as const, route: '/city-plate' },
];

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const pureVegMode = useUiStore((s) => s.pureVegMode);
  const heroMode = useUiStore((s) => s.heroMode);
  const setHeroMode = useUiStore((s) => s.setHeroMode);
  const cartCount = useCartStore((s) =>
    s.items.reduce((sum, i) => sum + i.quantity, 0)
  );

  const visibleDishes = useMemo(
    () =>
      pureVegMode ? MOCK_DISHES.filter((d) => d.isVeg) : MOCK_DISHES,
    [pureVegMode]
  );

  const under99Pairs = useMemo(() => {
    const items = visibleDishes.filter((d) => d.price <= 99).slice(0, 6);
    const pairs: Dish[][] = [];
    for (let i = 0; i < items.length; i += 2) {
      pairs.push(items.slice(i, i + 2));
    }
    return pairs;
  }, [visibleDishes]);

  const visibleKitchens = useMemo(
    () =>
      pureVegMode ? MOCK_KITCHENS.filter((k) => k.isPureVeg) : MOCK_KITCHENS,
    [pureVegMode]
  );

  const handleOpenDishKitchen = (dish: Dish) => {
    router.push(`/kitchen/${dish.kitchenId}`);
  };

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 8) }]}>
      <HomeHeader />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: cartCount > 0 ? 110 : 32 },
        ]}
      >
        {pureVegMode ? (
          /* Screen 09: Pure Veg Filtered State */
          <View style={styles.section}>
            <View style={styles.vegHeaderRow}>
              <View style={styles.vegHeaderLeft}>
                <Text style={styles.sectionHeadline}>Pure Veg Kitchens</Text>
                <Text style={styles.vegSub}>100% vegetarian kitchens nearby</Text>
              </View>
              <StickerBadge label="PURE VEG" variant="saffron" tiltDeg={-3} />
            </View>

            <View style={styles.gridWrap}>
              {under99Pairs.map((pair, idx) => (
                <View key={`veg-row-${idx}`} style={styles.gridRow}>
                  {pair.map((dish) => (
                    <DishCard
                      key={dish.id}
                      dish={dish}
                      onPress={handleOpenDishKitchen}
                    />
                  ))}
                  {pair.length === 1 && <View style={styles.gridSpacer} />}
                </View>
              ))}
            </View>
          </View>
        ) : (
          <>
            {/* Screens 05, 06, 07: Interactive 3:4 Hero Stage */}
            <HeroStage3x4
              mode={heroMode}
              onModeChange={setHeroMode}
              billPeelDish={CRUSH_BILL_PEEL_DISH}
              cravingDishes={CRAVING_DECK_DISHES}
              onOpenDishKitchen={handleOpenDishKitchen}
            />

            {/* Cutout Category Circles with Tilted Entry Price Stamps */}
            <View style={styles.categoryRow}>
              {QUICK_CATEGORIES.map((cat) => (
                <Pressable
                  key={cat.id}
                  onPress={() => router.push(cat.route as never)}
                  style={styles.categoryTile}
                >
                  <View style={styles.circleWrap}>
                    <Image
                      source={IMAGES[cat.imageKey]}
                      style={styles.circleImg}
                      contentFit="cover"
                    />
                    <StickerBadge
                      label={cat.stamp}
                      variant="saffron"
                      tiltDeg={-3}
                      style={styles.circleStamp}
                    />
                  </View>
                  <Text style={styles.categoryLabel}>{cat.label}</Text>
                </Pressable>
              ))}
            </View>

            {/* Double Digits Under ₹99 (2-col strict uniform DishCard grid) */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleGroup}>
                  <Text style={styles.doubleDigitsTitle}>DOUBLE DIGITS</Text>
                  <StickerBadge label="UNDER ₹99" variant="saffron" tiltDeg={-3} />
                </View>
                <Pressable
                  onPress={() => router.push('/budget/under-99')}
                  style={styles.seeAllBtn}
                >
                  <Text style={styles.seeAllText}>See All</Text>
                  <MaterialIcons name="chevron-right" size={16} color={colors.ink} />
                </Pressable>
              </View>

              <View style={styles.gridWrap}>
                {under99Pairs.slice(0, 2).map((pair, idx) => (
                  <View key={`dd-row-${idx}`} style={styles.gridRow}>
                    {pair.map((dish) => (
                      <DishCard
                        key={dish.id}
                        dish={dish}
                        onPress={handleOpenDishKitchen}
                      />
                    ))}
                    {pair.length === 1 && <View style={styles.gridSpacer} />}
                  </View>
                ))}
              </View>
            </View>

            {/* What's the mood? 2x2 Navigation Grid */}
            <View style={styles.section}>
              <Text style={styles.moodHeadline}>What's the mood?</Text>
              <View style={styles.moodGrid}>
                {MOOD_TILES.map((tile) => (
                  <Pressable
                    key={tile.id}
                    onPress={() => router.push(tile.route as never)}
                    style={({ pressed }) => [
                      styles.moodCard,
                      pressed && styles.cardPressed,
                    ]}
                  >
                    <Image
                      source={IMAGES[tile.imageKey]}
                      style={styles.moodThumb}
                      contentFit="cover"
                    />
                    <View style={styles.moodMeta}>
                      <Text style={styles.moodTitle} numberOfLines={1}>
                        {tile.title}
                      </Text>
                      <Text style={styles.moodSub} numberOfLines={1}>
                        {tile.sub}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
          </>
        )}

        {/* Neighborhood Kitchens Directory */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.moodHeadline}>Popular Kitchens</Text>
            <Text style={styles.zeroFeesRight}>Zero extra fees</Text>
          </View>

          <View style={styles.kitchenList}>
            {visibleKitchens.map((kitchen) => (
              <Pressable
                key={kitchen.id}
                onPress={() => router.push(`/kitchen/${kitchen.id}`)}
                style={({ pressed }) => [
                  styles.kitchenCard,
                  pressed && styles.cardPressed,
                ]}
              >
                <Image
                  source={IMAGES[kitchen.imageKey]}
                  style={styles.kitchenImg}
                  contentFit="cover"
                />
                <View style={styles.kitchenInfo}>
                  <View style={styles.kitchenTopRow}>
                    <Text style={styles.kitchenName} numberOfLines={1}>
                      {kitchen.name}
                    </Text>
                    <View style={styles.ratingPill}>
                      <MaterialIcons name="star" size={12} color={colors.ink} />
                      <Text style={styles.ratingText}>
                        {kitchen.rating.toFixed(1)}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.kitchenCuisines} numberOfLines={1}>
                    {kitchen.cuisines.join(' · ')}
                  </Text>
                  <View style={styles.kitchenMetaRow}>
                    <Text style={styles.kitchenMeta}>
                      {kitchen.deliveryMins} min · {kitchen.distanceKm} km
                    </Text>
                    <Text style={styles.kitchenSavings}>
                      Avg {formatRupees(kitchen.avgSavingsPerOrder)} saved
                    </Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Screen 08: Animated Running Receipt Dock */}
      <RunningReceiptDock bottomOffset={0} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 8,
    gap: 24,
  },
  section: {
    gap: spacing.md,
  },
  vegHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 4,
  },
  vegHeaderLeft: {
    flex: 1,
  },
  sectionHeadline: {
    ...typography.headlineMd,
    color: colors.ink,
  },
  vegSub: {
    ...typography.bodySm,
    color: colors.slate,
    marginTop: 2,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 4,
  },
  categoryTile: {
    flex: 1,
    alignItems: 'center',
    gap: 10,
  },
  circleWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  circleImg: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  circleStamp: {
    position: 'absolute',
    bottom: -2,
    alignSelf: 'center',
  },
  categoryLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.ink,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  doubleDigitsTitle: {
    fontFamily: fonts.displayExtraBold,
    fontSize: 20,
    letterSpacing: -0.4,
    color: colors.ink,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seeAllText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.ink,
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
  moodHeadline: {
    ...typography.headlineMd,
    color: colors.ink,
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  moodCard: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  moodThumb: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
  },
  moodMeta: {
    flex: 1,
    minWidth: 0,
  },
  moodTitle: {
    ...typography.titleSm,
    color: colors.ink,
  },
  moodSub: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 11.5,
    color: colors.emerald,
  },
  cardPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.92,
  },
  zeroFeesRight: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.emerald,
  },
  kitchenList: {
    gap: spacing.md,
  },
  kitchenCard: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  kitchenImg: {
    width: 96,
    height: 96,
  },
  kitchenInfo: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: 'space-between',
  },
  kitchenTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  kitchenName: {
    ...typography.titleMd,
    color: colors.ink,
    flex: 1,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: colors.saffron,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.sm,
  },
  ratingText: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 11,
    color: colors.ink,
    ...tabularStyle,
  },
  kitchenCuisines: {
    ...typography.bodySm,
    color: colors.slate,
  },
  kitchenMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  kitchenMeta: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 12,
    color: colors.slate,
    ...tabularStyle,
  },
  kitchenSavings: {
    fontFamily: fonts.bodyBold,
    fontSize: 11.5,
    color: colors.emerald,
    ...tabularStyle,
  },
});
