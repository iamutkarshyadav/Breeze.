import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IMAGES } from '@/assets';
import { DishCard } from '@/components/DishCard';
import { RunningReceiptDock } from '@/components/RunningReceiptDock';
import { StickerBadge } from '@/components/StickerBadge';
import { MOCK_DISHES, MOCK_KITCHENS, TRENDING_SEARCHES } from '@/data/mockData';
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

/**
 * Screens 16 (Recent & Trending), 17 (Autocomplete),
 * 18 (Results: Dishes), 19 (Results: Kitchens), 20 (Filter & Sort Sheet)
 */
export default function SearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ q?: string }>();

  const recentSearches = useUiStore((s) => s.recentSearches);
  const addRecentSearch = useUiStore((s) => s.addRecentSearch);
  const clearRecentSearches = useUiStore((s) => s.clearRecentSearches);
  const filters = useUiStore((s) => s.filters);
  const setFilters = useUiStore((s) => s.setFilters);
  const resetFilters = useUiStore((s) => s.resetFilters);
  const cartCount = useCartStore((s) =>
    s.items.reduce((sum, i) => sum + i.quantity, 0)
  );

  const [query, setQuery] = useState(params.q ?? '');
  const [submitted, setSubmitted] = useState(Boolean(params.q));
  const [activeTab, setActiveTab] = useState<'dishes' | 'kitchens'>('dishes');
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  // Local draft filter values inside bottom sheet (Screen 20)
  const [draftSort, setDraftSort] = useState(filters.sortBy);
  const [draftCap, setDraftCap] = useState<number | null>(filters.underPrice);
  const [draftVeg, setDraftVeg] = useState(filters.pureVegOnly);

  const openFilterSheet = () => {
    setDraftSort(filters.sortBy);
    setDraftCap(filters.underPrice);
    setDraftVeg(filters.pureVegOnly);
    setFilterSheetOpen(true);
  };

  const applyFilters = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setFilters({
      sortBy: draftSort,
      underPrice: draftCap,
      pureVegOnly: draftVeg,
    });
    setFilterSheetOpen(false);
  };

  const handleSubmit = (term?: string) => {
    const target = (term ?? query).trim();
    if (!target) return;
    setQuery(target);
    addRecentSearch(target);
    setSubmitted(true);
  };

  const q = query.trim().toLowerCase();

  const matchingDishes = useMemo(() => {
    let list = MOCK_DISHES.filter(
      (d) =>
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.kitchenName.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.tags.some((t) => t.toLowerCase().includes(q))
    );
    if (filters.pureVegOnly) list = list.filter((d) => d.isVeg);
    if (filters.underPrice) list = list.filter((d) => d.price <= filters.underPrice!);
    if (filters.sortBy === 'price_low') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (filters.sortBy === 'fastest') {
      list = [...list].sort((a, b) => a.prepMins - b.prepMins);
    } else if (filters.sortBy === 'savings') {
      list = [...list].sort(
        (a, b) => b.elsewherePrice - b.price - (a.elsewherePrice - a.price)
      );
    }
    return list;
  }, [q, filters]);

  const matchingKitchens = useMemo(() => {
    let list = MOCK_KITCHENS.filter(
      (k) =>
        !q ||
        k.name.toLowerCase().includes(q) ||
        k.area.toLowerCase().includes(q) ||
        k.cuisines.some((c) => c.toLowerCase().includes(q)) ||
        MOCK_DISHES.some(
          (d) =>
            d.kitchenId === k.id &&
            (d.name.toLowerCase().includes(q) ||
              d.tags.some((t) => t.toLowerCase().includes(q)))
        )
    );
    if (filters.pureVegOnly) list = list.filter((k) => k.isPureVeg);
    if (filters.sortBy === 'fastest') {
      list = [...list].sort((a, b) => a.deliveryMins - b.deliveryMins);
    }
    return list;
  }, [q, filters]);

  const dishPairs = useMemo(() => {
    const out: Dish[][] = [];
    for (let i = 0; i < matchingDishes.length; i += 2) {
      out.push(matchingDishes.slice(i, i + 2));
    }
    return out;
  }, [matchingDishes]);

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 10) }]}>
      {/* Top Search Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.iconCircle}
          accessibilityLabel="Back"
        >
          <MaterialIcons name="arrow-back" size={20} color={colors.ink} />
        </Pressable>

        <View style={[styles.inputWrap, !submitted && styles.inputWrapFocused]}>
          <MaterialIcons name="search" size={18} color={colors.ink} />
          <TextInput
            value={query}
            onChangeText={(text) => {
              setQuery(text);
              setSubmitted(false);
            }}
            onSubmitEditing={() => handleSubmit()}
            placeholder="Search biryani, dosa, rolls"
            placeholderTextColor={colors.muted}
            style={styles.input}
            returnKeyType="search"
            autoFocus={!params.q}
          />
          {query.length > 0 && (
            <Pressable
              onPress={() => {
                setQuery('');
                setSubmitted(false);
              }}
              hitSlop={8}
            >
              <MaterialIcons name="close" size={18} color={colors.muted} />
            </Pressable>
          )}
        </View>

        {submitted && (
          <Pressable
            onPress={openFilterSheet}
            style={styles.iconCircle}
            accessibilityLabel="Filter and sort"
          >
            <MaterialIcons name="tune" size={20} color={colors.ink} />
          </Pressable>
        )}
      </View>

      {/* Screen 18/19: Dishes | Kitchens Tabs when Submitted */}
      {submitted && (
        <>
          <View style={styles.tabRow}>
            <Pressable
              onPress={() => setActiveTab('dishes')}
              style={[
                styles.tabItem,
                activeTab === 'dishes' && styles.tabItemActive,
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'dishes' && styles.tabTextActive,
                ]}
              >
                Dishes ({matchingDishes.length})
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setActiveTab('kitchens')}
              style={[
                styles.tabItem,
                activeTab === 'kitchens' && styles.tabItemActive,
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'kitchens' && styles.tabTextActive,
                ]}
              >
                Kitchens ({matchingKitchens.length})
              </Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickChipRow}
          >
            <Pressable
              onPress={() =>
                setFilters({
                  underPrice: filters.underPrice === 99 ? null : 99,
                })
              }
              style={[
                styles.quickChip,
                filters.underPrice === 99 && styles.quickChipActive,
              ]}
            >
              <Text
                style={[
                  styles.quickChipText,
                  filters.underPrice === 99 && styles.quickChipTextActive,
                ]}
              >
                Under ₹99
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setFilters({ pureVegOnly: !filters.pureVegOnly })}
              style={[
                styles.quickChip,
                filters.pureVegOnly && styles.quickChipActive,
              ]}
            >
              <Text
                style={[
                  styles.quickChipText,
                  filters.pureVegOnly && styles.quickChipTextActive,
                ]}
              >
                Pure Veg
              </Text>
            </Pressable>
            <Pressable
              onPress={() =>
                setFilters({
                  sortBy: filters.sortBy === 'fastest' ? 'relevance' : 'fastest',
                })
              }
              style={[
                styles.quickChip,
                filters.sortBy === 'fastest' && styles.quickChipActive,
              ]}
            >
              <Text
                style={[
                  styles.quickChipText,
                  filters.sortBy === 'fastest' && styles.quickChipTextActive,
                ]}
              >
                Fastest
              </Text>
            </Pressable>
          </ScrollView>
        </>
      )}

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.body,
          { paddingBottom: cartCount > 0 ? 110 : 32 },
        ]}
      >
        {/* Screen 16: Empty Query — Recent & Popular */}
        {!q && !submitted && (
          <>
            {recentSearches.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionLabel}>Recent</Text>
                  <Pressable onPress={clearRecentSearches}>
                    <Text style={styles.clearText}>Clear</Text>
                  </Pressable>
                </View>
                <View style={styles.recentCard}>
                  {recentSearches.map((term, idx) => (
                    <Pressable
                      key={`${term}-${idx}`}
                      onPress={() => handleSubmit(term)}
                      style={[
                        styles.recentRow,
                        idx > 0 && styles.recentDivider,
                      ]}
                    >
                      <View style={styles.recentLeft}>
                        <MaterialIcons
                          name="history"
                          size={18}
                          color={colors.slate}
                        />
                        <Text style={styles.recentText}>{term}</Text>
                      </View>
                      <MaterialIcons
                        name="north-west"
                        size={16}
                        color={colors.muted}
                      />
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Trending</Text>
              <View style={styles.trendingWrap}>
                {TRENDING_SEARCHES.map((term) => (
                  <Pressable
                    key={term}
                    onPress={() => handleSubmit(term)}
                    style={styles.trendChip}
                  >
                    <Text style={styles.trendText}>{term}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.headline}>Ordered most right now</Text>
              <View style={styles.gridRow}>
                <DishCard
                  dish={MOCK_DISHES[0]}
                  onPress={(d) => router.push(`/kitchen/${d.kitchenId}`)}
                />
                <DishCard
                  dish={MOCK_DISHES[5]}
                  onPress={(d) => router.push(`/kitchen/${d.kitchenId}`)}
                />
              </View>
            </View>
          </>
        )}

        {/* Screen 17: Live Autocomplete */}
        {q.length > 0 && !submitted && (
          <View style={styles.autoList}>
            {matchingDishes.slice(0, 8).map((dish, idx) => (
              <Pressable
                key={dish.id}
                onPress={() => handleSubmit(dish.name)}
                style={[styles.autoRow, idx > 0 && styles.autoDivider]}
              >
                <Image
                  source={IMAGES[dish.imageKey]}
                  style={styles.autoThumb}
                  contentFit="cover"
                />
                <View style={styles.autoMeta}>
                  <Text style={styles.autoTitle} numberOfLines={1}>
                    {dish.name}
                  </Text>
                  <Text style={styles.autoSub} numberOfLines={1}>
                    {dish.kitchenName}
                  </Text>
                </View>
                <Text style={styles.autoPrice}>{formatRupees(dish.price)}</Text>
              </Pressable>
            ))}
            {matchingDishes.length === 0 && (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>No dishes for "{query}"</Text>
                <Text style={styles.emptySub}>
                  Try Dosa, Biryani, Roll, Chole, or Thali.
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Screen 18: Results — Dishes */}
        {submitted && activeTab === 'dishes' && (
          <View style={styles.gridWrap}>
            {dishPairs.map((pair, idx) => (
              <View key={`sr-${idx}`} style={styles.gridRow}>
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
            {matchingDishes.length === 0 && (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>No dishes match these filters</Text>
                <Pressable onPress={resetFilters} style={styles.resetInlineBtn}>
                  <Text style={styles.resetInlineText}>Reset filters</Text>
                </Pressable>
              </View>
            )}
          </View>
        )}

        {/* Screen 19: Results — Kitchens */}
        {submitted && activeTab === 'kitchens' && (
          <View style={styles.kitchenList}>
            {matchingKitchens.map((kitchen) => (
              <Pressable
                key={kitchen.id}
                onPress={() => router.push(`/kitchen/${kitchen.id}`)}
                style={styles.kitchenCard}
              >
                <Image
                  source={IMAGES[kitchen.imageKey]}
                  style={styles.kitchenThumb}
                  contentFit="cover"
                />
                <View style={styles.kitchenMeta}>
                  <View style={styles.kitchenTop}>
                    <Text style={styles.kitchenName} numberOfLines={1}>
                      {kitchen.name}
                    </Text>
                    <StickerBadge
                      label="NO MARKUP"
                      variant="saffron"
                      tiltDeg={-2}
                    />
                  </View>
                  <Text style={styles.kitchenSub} numberOfLines={1}>
                    {kitchen.deliveryMins} min · {kitchen.distanceKm} km ·{' '}
                    {kitchen.cuisines[0]}
                  </Text>
                  <Text style={styles.kitchenFrom}>
                    Dishes from ₹49 · Avg {formatRupees(kitchen.avgSavingsPerOrder)} saved
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      <RunningReceiptDock bottomOffset={0} />

      {/* Screen 20: Filter & Sort Bottom Sheet */}
      <Modal
        visible={filterSheetOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setFilterSheetOpen(false)}
      >
        <View style={styles.sheetBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setFilterSheetOpen(false)}
          />
          <View
            style={[
              styles.sheetCard,
              { paddingBottom: Math.max(insets.bottom, 16) + 8 },
            ]}
          >
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Filter & Sort</Text>
              <Pressable
                onPress={() => setFilterSheetOpen(false)}
                style={styles.sheetClose}
              >
                <MaterialIcons name="close" size={20} color={colors.ink} />
              </Pressable>
            </View>

            <View style={styles.sheetSection}>
              <Text style={styles.sheetLabel}>Sort by</Text>
              <View style={styles.radioBox}>
                {(
                  [
                    { id: 'price_low', label: 'Lowest Total' },
                    { id: 'fastest', label: 'Quickest' },
                    { id: 'savings', label: 'Biggest Savings' },
                  ] as const
                ).map((opt, idx) => {
                  const selected = draftSort === opt.id;
                  return (
                    <Pressable
                      key={opt.id}
                      onPress={() => setDraftSort(opt.id)}
                      style={[
                        styles.radioRow,
                        idx > 0 && styles.radioDivider,
                      ]}
                    >
                      <Text style={styles.radioText}>{opt.label}</Text>
                      <View
                        style={[
                          styles.radioOuter,
                          selected && styles.radioOuterActive,
                        ]}
                      >
                        {selected && <View style={styles.radioInner} />}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.sheetSection}>
              <Text style={styles.sheetLabel}>Spend cap</Text>
              <View style={styles.capRow}>
                {[30, 50, 99, 150, 250].map((cap) => {
                  const active = draftCap === cap;
                  return (
                    <Pressable
                      key={cap}
                      onPress={() => setDraftCap(active ? null : cap)}
                      style={[styles.capPill, active && styles.capPillActive]}
                    >
                      <Text
                        style={[
                          styles.capText,
                          active && styles.capTextActive,
                        ]}
                      >
                        ₹{cap}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.sheetSection}>
              <Text style={styles.sheetLabel}>Dietary</Text>
              <Pressable
                onPress={() => setDraftVeg(!draftVeg)}
                style={[styles.vegToggle, draftVeg && styles.vegToggleActive]}
              >
                <MaterialIcons
                  name={draftVeg ? 'check-circle' : 'radio-button-unchecked'}
                  size={18}
                  color={draftVeg ? colors.primary : colors.muted}
                />
                <Text style={styles.vegToggleText}>Pure Veg only</Text>
              </Pressable>
            </View>

            <View style={styles.sheetActions}>
              <Pressable
                onPress={() => {
                  setDraftSort('relevance');
                  setDraftCap(null);
                  setDraftVeg(false);
                  resetFilters();
                  setFilterSheetOpen(false);
                }}
                style={styles.resetBtn}
              >
                <Text style={styles.resetBtnText}>Reset</Text>
              </Pressable>
              <Pressable onPress={applyFilters} style={styles.applyBtn}>
                <Text style={styles.applyBtnText}>Apply</Text>
              </Pressable>
            </View>
          </View>
        </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.pageMargin,
    paddingVertical: 10,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputWrap: {
    flex: 1,
    height: 42,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputWrapFocused: {
    borderColor: colors.ink,
  },
  input: {
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    color: colors.ink,
    paddingVertical: 0,
  },
  tabRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.outline,
    paddingHorizontal: spacing.pageMargin,
    gap: 20,
  },
  tabItem: {
    paddingVertical: 10,
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
  },
  tabItemActive: {
    borderBottomColor: colors.primary,
  },
  tabText: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.slate,
  },
  tabTextActive: {
    color: colors.ink,
  },
  quickChipRow: {
    paddingHorizontal: spacing.pageMargin,
    paddingVertical: 12,
    gap: 8,
  },
  quickChip: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  quickChipActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  quickChipText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.ink,
  },
  quickChipTextActive: {
    color: colors.onInk,
  },
  body: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 6,
    gap: 20,
  },
  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.slate,
  },
  clearText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.ink,
    textDecorationLine: 'underline',
  },
  recentCard: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    overflow: 'hidden',
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  recentDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.outline,
  },
  recentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  recentText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 14,
    color: colors.ink,
  },
  trendingWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  trendChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  trendText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 12.5,
    color: colors.ink,
  },
  headline: {
    ...typography.headlineMd,
    color: colors.ink,
  },
  autoList: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    overflow: 'hidden',
  },
  autoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  autoDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.outline,
  },
  autoThumb: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  autoMeta: {
    flex: 1,
    minWidth: 0,
  },
  autoTitle: {
    ...typography.titleSm,
    color: colors.ink,
  },
  autoSub: {
    ...typography.bodySm,
    color: colors.slate,
  },
  autoPrice: {
    ...typography.priceMd,
    color: colors.emerald,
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
  kitchenList: {
    gap: spacing.md,
  },
  kitchenCard: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: 12,
    gap: 12,
    alignItems: 'center',
  },
  kitchenThumb: {
    width: 72,
    height: 72,
    borderRadius: radii.md,
  },
  kitchenMeta: {
    flex: 1,
    gap: 4,
  },
  kitchenTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  kitchenName: {
    ...typography.titleMd,
    color: colors.ink,
    flex: 1,
  },
  kitchenSub: {
    ...typography.bodySm,
    color: colors.slate,
  },
  kitchenFrom: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.emerald,
    ...tabularStyle,
  },
  emptyBox: {
    paddingVertical: 40,
    alignItems: 'center',
    gap: 10,
  },
  emptyTitle: {
    ...typography.titleMd,
    color: colors.ink,
  },
  emptySub: {
    ...typography.bodySm,
    color: colors.slate,
  },
  resetInlineBtn: {
    backgroundColor: colors.ink,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radii.full,
  },
  resetInlineText: {
    ...typography.labelSm,
    color: colors.onInk,
  },

  // Bottom sheet (Screen 20)
  sheetBackdrop: {
    flex: 1,
    backgroundColor: colors.scrim,
    justifyContent: 'flex-end',
  },
  sheetCard: {
    backgroundColor: colors.surfaceContainer,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 18,
    gap: 16,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.outline,
    paddingBottom: 12,
  },
  sheetTitle: {
    ...typography.headlineMd,
    color: colors.ink,
  },
  sheetClose: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetSection: {
    gap: 8,
  },
  sheetLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.slate,
  },
  radioBox: {
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radii.md,
    overflow: 'hidden',
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  radioDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.outline,
  },
  radioText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 14,
    color: colors.ink,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: {
    borderColor: colors.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  capRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  capPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  capPillActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  capText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.ink,
    ...tabularStyle,
  },
  capTextActive: {
    color: colors.onInk,
  },
  vegToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.outline,
    alignSelf: 'flex-start',
  },
  vegToggleActive: {
    borderColor: colors.ink,
    backgroundColor: colors.surface,
  },
  vegToggleText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.ink,
  },
  sheetActions: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 4,
  },
  resetBtn: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radii.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  resetBtnText: {
    ...typography.labelLg,
    color: colors.ink,
  },
  applyBtn: {
    flex: 1.6,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  applyBtnText: {
    ...typography.labelLg,
    color: colors.onPrimary,
  },
});
