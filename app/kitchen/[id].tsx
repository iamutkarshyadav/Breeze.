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
import Animated, { SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IMAGES } from '@/assets';
import { DishCard } from '@/components/DishCard';
import { StickerBadge } from '@/components/StickerBadge';
import { MOCK_DISHES, MOCK_KITCHENS } from '@/data/mockData';
import { useCartStore, useUiStore } from '@/store';
import type { CartItem, Dish } from '@/types';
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
 * Screens 21 (Kitchen Detail & Menu), 22 (Dark Receipt Dock),
 * 23 (Quick Category Jump Overlay), 24 (In-Menu Search),
 * 25 (Item Customization Sheet)
 */
export default function KitchenDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const kitchen =
    MOCK_KITCHENS.find((k) => k.id === id) ?? MOCK_KITCHENS[0];
  const allKitchenDishes = useMemo(
    () => MOCK_DISHES.filter((d) => d.kitchenId === kitchen.id),
    [kitchen.id]
  );

  const addItem = useCartStore((s) => s.addItem);
  const items = useCartStore((s) => s.items);
  const getBillBreakdown = useCartStore((s) => s.getBillBreakdown);
  const showToast = useUiStore((s) => s.showToast);

  const [selectedSection, setSelectedSection] = useState<string>(
    kitchen.menuSections[0] ?? 'All'
  );
  const [inMenuSearchOpen, setInMenuSearchOpen] = useState(false);
  const [menuQuery, setMenuQuery] = useState('');
  const [jumpSheetOpen, setJumpSheetOpen] = useState(false);

  // Item Customization Sheet (Screen 25)
  const [customDish, setCustomDish] = useState<Dish | null>(null);
  const [customQty, setCustomQty] = useState(1);
  const [selectedOpts, setSelectedOpts] = useState<Record<string, string[]>>({});

  const filteredDishes = useMemo(() => {
    const q = menuQuery.trim().toLowerCase();
    if (inMenuSearchOpen && q) {
      return allKitchenDishes.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.shortDescription.toLowerCase().includes(q)
      );
    }
    if (selectedSection === kitchen.menuSections[0] || selectedSection === 'All') {
      return allKitchenDishes;
    }
    const exact = allKitchenDishes.filter((d) => d.menuSection === selectedSection);
    return exact.length > 0 ? exact : allKitchenDishes;
  }, [allKitchenDishes, inMenuSearchOpen, menuQuery, selectedSection, kitchen.menuSections]);

  const dishPairs = useMemo(() => {
    const out: Dish[][] = [];
    for (let i = 0; i < filteredDishes.length; i += 2) {
      out.push(filteredDishes.slice(i, i + 2));
    }
    return out;
  }, [filteredDishes]);

  const openCustomization = (dish: Dish) => {
    const defaults: Record<string, string[]> = {};
    dish.customizations?.forEach((grp) => {
      if (grp.required) {
        const def = grp.options.find((o) => o.isDefault) ?? grp.options[0];
        if (def) defaults[grp.id] = [def.id];
      } else {
        defaults[grp.id] = [];
      }
    });
    setSelectedOpts(defaults);
    setCustomQty(1);
    setCustomDish(dish);
  };

  const toggleOption = (groupId: string, optionId: string, maxSelect: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setSelectedOpts((prev) => {
      const current = prev[groupId] ?? [];
      if (maxSelect === 1) {
        return { ...prev, [groupId]: [optionId] };
      }
      if (current.includes(optionId)) {
        return { ...prev, [groupId]: current.filter((x) => x !== optionId) };
      }
      return { ...prev, [groupId]: [...current, optionId].slice(0, maxSelect) };
    });
  };

  const customTotalPrice = useMemo(() => {
    if (!customDish) return 0;
    let delta = 0;
    customDish.customizations?.forEach((grp) => {
      const chosen = selectedOpts[grp.id] ?? [];
      grp.options.forEach((opt) => {
        if (chosen.includes(opt.id)) delta += opt.priceDelta;
      });
    });
    return (customDish.price + delta) * customQty;
  }, [customDish, selectedOpts, customQty]);

  const handleConfirmCustomAdd = () => {
    if (!customDish) return;
    const chosenOptions: CartItem['selectedOptions'] = [];
    customDish.customizations?.forEach((grp) => {
      const chosen = selectedOpts[grp.id] ?? [];
      grp.options.forEach((opt) => {
        if (chosen.includes(opt.id)) {
          chosenOptions.push({
            groupTitle: grp.title,
            optionId: opt.id,
            name: opt.name,
            priceDelta: opt.priceDelta,
          });
        }
      });
    });

    for (let i = 0; i < customQty; i++) {
      const res = addItem(customDish, chosenOptions);
      if (res === 'conflict') {
        setCustomDish(null);
        return;
      }
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    showToast(`Added ${customQty} × ${customDish.name}`);
    setCustomDish(null);
  };

  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const bill = getBillBreakdown();

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 8) }]}>
      {/* Header — normal (21) vs in-menu search (24) */}
      {inMenuSearchOpen ? (
        <View style={styles.header}>
          <Pressable
            onPress={() => {
              setInMenuSearchOpen(false);
              setMenuQuery('');
            }}
            style={styles.iconCircle}
          >
            <MaterialIcons name="arrow-back" size={20} color={colors.ink} />
          </Pressable>
          <View style={styles.searchBox}>
            <MaterialIcons name="search" size={18} color={colors.ink} />
            <TextInput
              value={menuQuery}
              onChangeText={setMenuQuery}
              autoFocus
              placeholder={`Search in ${kitchen.name}`}
              placeholderTextColor={colors.muted}
              style={styles.searchInput}
            />
            {menuQuery.length > 0 && (
              <Pressable onPress={() => setMenuQuery('')}>
                <MaterialIcons name="close" size={18} color={colors.muted} />
              </Pressable>
            )}
          </View>
        </View>
      ) : (
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.iconCircle}
            accessibilityLabel="Back"
          >
            <MaterialIcons name="arrow-back" size={20} color={colors.ink} />
          </Pressable>
          <Text style={styles.headerName} numberOfLines={1}>
            {kitchen.name}
          </Text>
          <Pressable
            onPress={() => setInMenuSearchOpen(true)}
            style={styles.iconCircle}
            accessibilityLabel="Search menu"
          >
            <MaterialIcons name="search" size={20} color={colors.ink} />
          </Pressable>
          <Pressable
            onPress={() => router.push(`/kitchen/info/${kitchen.id}`)}
            style={styles.iconCircle}
            accessibilityLabel="Kitchen info and hygiene"
          >
            <MaterialIcons name="info-outline" size={20} color={colors.ink} />
          </Pressable>
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: cartCount > 0 ? 116 : 84 },
        ]}
      >
        {!inMenuSearchOpen ? (
          <>
            {/* Kitchen Summary Card */}
            <View style={styles.heroCard}>
              <View style={styles.heroTopRow}>
                <View style={styles.heroLeft}>
                  <View style={styles.badgeLine}>
                    <StickerBadge
                      label="NO APP TAX"
                      variant="saffron"
                      tiltDeg={-2}
                    />
                    {kitchen.isPureVeg && (
                      <Text style={styles.pureVegTag}>PURE VEG</Text>
                    )}
                  </View>
                  <Text style={styles.kitchenTitle}>{kitchen.name}</Text>
                  <Text style={styles.kitchenSub}>
                    {kitchen.cuisines[0]} · {kitchen.area}
                  </Text>
                </View>

                <View style={styles.ratingCard}>
                  <View style={styles.ratingTop}>
                    <MaterialIcons name="star" size={14} color={colors.ink} />
                    <Text style={styles.ratingScore}>
                      {kitchen.rating.toFixed(1)}
                    </Text>
                  </View>
                  <Text style={styles.ratingCount}>
                    {(kitchen.reviewCount / 1000).toFixed(1)}k
                  </Text>
                </View>
              </View>

              <View style={styles.metaStrip}>
                <View style={styles.metaChip}>
                  <MaterialIcons
                    name="schedule"
                    size={15}
                    color={colors.primary}
                  />
                  <Text style={styles.metaText}>{kitchen.deliveryMins} mins</Text>
                </View>
                <View style={styles.metaChip}>
                  <MaterialIcons name="near-me" size={15} color={colors.slate} />
                  <Text style={styles.metaText}>{kitchen.distanceKm} km</Text>
                </View>
                <View style={styles.freeDeliveryBadge}>
                  <Text style={styles.freeDeliveryText}>₹0 Delivery Fee</Text>
                </View>
              </View>
            </View>

            {/* Menu Section Filter Pills */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.sectionPillRow}
            >
              {kitchen.menuSections.map((sec) => {
                const active = selectedSection === sec;
                return (
                  <Pressable
                    key={sec}
                    onPress={() => setSelectedSection(sec)}
                    style={[styles.secPill, active && styles.secPillActive]}
                  >
                    <Text
                      style={[
                        styles.secPillText,
                        active && styles.secPillTextActive,
                      ]}
                    >
                      {sec}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.menuHeadingRow}>
              <Text style={styles.menuHeading}>{selectedSection}</Text>
              <Text style={styles.dishCount}>
                {filteredDishes.length}{' '}
                {filteredDishes.length === 1 ? 'dish' : 'dishes'}
              </Text>
            </View>
          </>
        ) : (
          <View style={styles.menuHeadingRow}>
            <Text style={styles.inMenuCount}>
              {filteredDishes.length} matches in {kitchen.name}
            </Text>
            {kitchen.isPureVeg && (
              <Text style={styles.pureVegTag}>PURE VEG</Text>
            )}
          </View>
        )}

        {/* Uniform 2-col Dish Grid */}
        <View style={styles.gridWrap}>
          {dishPairs.map((pair, idx) => (
            <View key={`km-${idx}`} style={styles.gridRow}>
              {pair.map((dish) => (
                <DishCard
                  key={dish.id}
                  dish={dish}
                  onPress={openCustomization}
                />
              ))}
              {pair.length === 1 && <View style={styles.gridSpacer} />}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Floating Menu Jump Button (opens Screen 23) */}
      {!inMenuSearchOpen && (
        <Pressable
          onPress={() => setJumpSheetOpen(true)}
          style={[
            styles.jumpFab,
            {
              bottom:
                cartCount > 0
                  ? Math.max(insets.bottom, 12) + 84
                  : Math.max(insets.bottom, 16) + 12,
            },
          ]}
        >
          <MaterialIcons name="menu-book" size={16} color={colors.onInk} />
          <Text style={styles.jumpFabText}>Menu</Text>
        </Pressable>
      )}

      {/* Screen 22: Dark Receipt Pill Dock */}
      {cartCount > 0 && (
        <Animated.View
          entering={SlideInDown.springify().damping(22).stiffness(240)}
          style={[
            styles.darkDockWrap,
            { paddingBottom: Math.max(insets.bottom, 12) },
          ]}
        >
          <Pressable
            onPress={() => router.push('/cart')}
            style={styles.darkDock}
          >
            <View style={styles.dockLeft}>
              <Text style={styles.dockTop}>
                {cartCount} {cartCount === 1 ? 'item' : 'items'} ·{' '}
                {formatRupees(bill.grandTotal)}
              </Text>
              <Text style={styles.dockSaved}>
                {formatRupees(bill.totalSavings)} saved vs other apps
              </Text>
            </View>
            <View style={styles.dockBtn}>
              <Text style={styles.dockBtnText}>View Bill →</Text>
            </View>
          </Pressable>
        </Animated.View>
      )}

      {/* Screen 23: Quick Category Jump Overlay */}
      <Modal
        visible={jumpSheetOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setJumpSheetOpen(false)}
      >
        <View style={styles.sheetBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setJumpSheetOpen(false)}
          />
          <View
            style={[
              styles.jumpSheet,
              { paddingBottom: Math.max(insets.bottom, 16) + 12 },
            ]}
          >
            <View style={styles.jumpHeader}>
              <View>
                <Text style={styles.jumpSub}>{kitchen.name}</Text>
                <Text style={styles.jumpTitle}>Jump to section</Text>
              </View>
              <Pressable
                onPress={() => setJumpSheetOpen(false)}
                style={styles.iconCircle}
              >
                <MaterialIcons name="close" size={20} color={colors.ink} />
              </Pressable>
            </View>

            {kitchen.menuSections.map((sec, idx) => {
              const active = sec === selectedSection;
              const secCount =
                idx === 0
                  ? allKitchenDishes.length
                  : Math.max(
                      1,
                      allKitchenDishes.filter((d) => d.menuSection === sec)
                        .length
                    );
              return (
                <Pressable
                  key={sec}
                  onPress={() => {
                    setSelectedSection(sec);
                    setJumpSheetOpen(false);
                  }}
                  style={[styles.jumpRow, idx > 0 && styles.jumpDivider]}
                >
                  <Text
                    style={[styles.jumpRowText, active && styles.jumpRowActive]}
                  >
                    {sec}
                  </Text>
                  <View style={styles.countPill}>
                    <Text style={styles.countPillText}>{secCount}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </Modal>

      {/* Screen 25: Item Customization Sheet */}
      <Modal
        visible={Boolean(customDish)}
        transparent
        animationType="slide"
        onRequestClose={() => setCustomDish(null)}
      >
        {customDish && (
          <View style={styles.customModalRoot}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 110 }}
            >
              <View style={styles.customImageWrap}>
                <Image
                  source={IMAGES[customDish.imageKey]}
                  style={styles.customImage}
                  contentFit="cover"
                />
                <Pressable
                  onPress={() => setCustomDish(null)}
                  style={[
                    styles.customCloseBtn,
                    { top: Math.max(insets.top, 12) + 8 },
                  ]}
                >
                  <MaterialIcons name="close" size={22} color={colors.ink} />
                </Pressable>
              </View>

              <View style={styles.customBody}>
                <View style={styles.customPriceRow}>
                  <Text style={styles.customPrice}>
                    {formatRupees(customDish.price)}
                  </Text>
                  <Text style={styles.customStrike}>
                    {formatRupees(customDish.elsewherePrice)}
                  </Text>
                </View>
                <Text style={styles.customTitle}>{customDish.name}</Text>
                <Text style={styles.customDesc}>
                  {customDish.shortDescription}
                </Text>

                {customDish.customizations?.map((grp) => {
                  const chosen = selectedOpts[grp.id] ?? [];
                  return (
                    <View key={grp.id} style={styles.customGroup}>
                      <View style={styles.customGroupHeader}>
                        <Text style={styles.customGroupTitle}>{grp.title}</Text>
                        {grp.required && (
                          <Text style={styles.requiredLabel}>Required</Text>
                        )}
                      </View>

                      <View style={styles.optCard}>
                        {grp.options.map((opt, idx) => {
                          const isSelected = chosen.includes(opt.id);
                          return (
                            <Pressable
                              key={opt.id}
                              onPress={() =>
                                toggleOption(grp.id, opt.id, grp.maxSelect)
                              }
                              style={[
                                styles.optRow,
                                idx > 0 && styles.optDivider,
                              ]}
                            >
                              <Text style={styles.optName}>{opt.name}</Text>
                              <View style={styles.optRight}>
                                <Text style={styles.optDelta}>
                                  {opt.priceDelta === 0
                                    ? formatRupees(customDish.price)
                                    : `+${formatRupees(opt.priceDelta)}`}
                                </Text>
                                <MaterialIcons
                                  name={
                                    grp.maxSelect === 1
                                      ? isSelected
                                        ? 'radio-button-checked'
                                        : 'radio-button-unchecked'
                                      : isSelected
                                      ? 'check-box'
                                      : 'check-box-outline-blank'
                                  }
                                  size={20}
                                  color={
                                    isSelected ? colors.primary : colors.muted
                                  }
                                />
                              </View>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>
                  );
                })}
              </View>
            </ScrollView>

            {/* Bottom Add CTA Bar */}
            <View
              style={[
                styles.customFooter,
                { paddingBottom: Math.max(insets.bottom, 14) },
              ]}
            >
              <View style={styles.qtyControl}>
                <Pressable
                  onPress={() => setCustomQty((q) => Math.max(1, q - 1))}
                  style={styles.qtyBtn}
                >
                  <MaterialIcons name="remove" size={18} color={colors.ink} />
                </Pressable>
                <Text style={styles.qtyVal}>{customQty}</Text>
                <Pressable
                  onPress={() => setCustomQty((q) => q + 1)}
                  style={styles.qtyBtn}
                >
                  <MaterialIcons name="add" size={18} color={colors.ink} />
                </Pressable>
              </View>

              <Pressable
                onPress={handleConfirmCustomAdd}
                style={styles.customAddBtn}
              >
                <Text style={styles.customAddText}>
                  Add · {formatRupees(customTotalPrice)}
                </Text>
              </Pressable>
            </View>
          </View>
        )}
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
    gap: 8,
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
  headerName: {
    ...typography.titleMd,
    color: colors.ink,
    flex: 1,
    textAlign: 'center',
  },
  searchBox: {
    flex: 1,
    height: 40,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.ink,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    color: colors.ink,
    paddingVertical: 0,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 6,
    gap: 16,
  },
  heroCard: {
    gap: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.outline,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroLeft: {
    flex: 1,
    gap: 4,
  },
  badgeLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  pureVegTag: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 11,
    letterSpacing: 0.3,
    color: colors.emerald,
  },
  kitchenTitle: {
    ...typography.headlineLg,
    color: colors.ink,
  },
  kitchenSub: {
    ...typography.bodySm,
    color: colors.slate,
  },
  ratingCard: {
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radii.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
    alignItems: 'center',
    gap: 2,
  },
  ratingTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingScore: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 14,
    color: colors.ink,
    ...tabularStyle,
  },
  ratingCount: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: colors.slate,
    ...tabularStyle,
  },
  metaStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.ink,
    ...tabularStyle,
  },
  freeDeliveryBadge: {
    backgroundColor: colors.emeraldTint,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.sm,
  },
  freeDeliveryText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.emerald,
  },
  sectionPillRow: {
    gap: 8,
    paddingVertical: 2,
  },
  secPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  secPillActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  secPillText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.ink,
  },
  secPillTextActive: {
    color: colors.onInk,
  },
  menuHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuHeading: {
    ...typography.headlineMd,
    color: colors.ink,
  },
  dishCount: {
    ...typography.bodySm,
    color: colors.slate,
    ...tabularStyle,
  },
  inMenuCount: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.ink,
    ...tabularStyle,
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
  jumpFab: {
    position: 'absolute',
    right: spacing.pageMargin,
    backgroundColor: colors.ink,
    borderRadius: radii.full,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    zIndex: 40,
  },
  jumpFabText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.onInk,
  },
  darkDockWrap: {
    position: 'absolute',
    left: spacing.pageMargin,
    right: spacing.pageMargin,
    bottom: 0,
    zIndex: 50,
  },
  darkDock: {
    backgroundColor: colors.ink,
    borderRadius: radii.lg,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  dockLeft: {
    flex: 1,
    gap: 2,
  },
  dockTop: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 14,
    color: colors.onInk,
    ...tabularStyle,
  },
  dockSaved: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 12,
    color: colors.saffron,
    ...tabularStyle,
  },
  dockBtn: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  dockBtnText: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 13,
    color: colors.ink,
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: colors.scrim,
    justifyContent: 'flex-end',
  },
  jumpSheet: {
    backgroundColor: colors.surfaceContainer,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 18,
  },
  jumpHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.outline,
  },
  jumpSub: {
    ...typography.bodySm,
    color: colors.slate,
  },
  jumpTitle: {
    ...typography.headlineMd,
    color: colors.ink,
  },
  jumpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
  },
  jumpDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.outline,
  },
  jumpRowText: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.ink,
  },
  jumpRowActive: {
    color: colors.emerald,
  },
  countPill: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radii.full,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  countPillText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.ink,
    ...tabularStyle,
  },

  // Customization Sheet (25)
  customModalRoot: {
    flex: 1,
    backgroundColor: colors.surfaceContainer,
  },
  customImageWrap: {
    width: '100%',
    height: 310,
    position: 'relative',
  },
  customImage: {
    width: '100%',
    height: '100%',
  },
  customCloseBtn: {
    position: 'absolute',
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customBody: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 18,
    gap: 10,
  },
  customPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  customPrice: {
    ...typography.priceMd,
    color: colors.emerald,
    fontSize: 18,
  },
  customStrike: {
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    color: colors.muted,
    textDecorationLine: 'line-through',
    ...tabularStyle,
  },
  customTitle: {
    ...typography.headlineMd,
    color: colors.ink,
  },
  customDesc: {
    ...typography.bodyMd,
    color: colors.slate,
  },
  customGroup: {
    marginTop: 12,
    gap: 8,
  },
  customGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  customGroupTitle: {
    ...typography.titleMd,
    color: colors.ink,
  },
  requiredLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.emerald,
  },
  optCard: {
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radii.md,
    overflow: 'hidden',
  },
  optRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  optDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.outline,
  },
  optName: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 14,
    color: colors.ink,
  },
  optRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  optDelta: {
    fontFamily: fonts.bodyBold,
    fontSize: 13.5,
    color: colors.emerald,
    ...tabularStyle,
  },
  customFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surfaceContainer,
    borderTopWidth: 1,
    borderTopColor: colors.outline,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radii.md,
    height: 48,
    paddingHorizontal: 6,
    gap: 10,
  },
  qtyBtn: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyVal: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 15,
    color: colors.ink,
    minWidth: 16,
    textAlign: 'center',
    ...tabularStyle,
  },
  customAddBtn: {
    flex: 1,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customAddText: {
    ...typography.labelLg,
    color: colors.onPrimary,
    ...tabularStyle,
  },
});
