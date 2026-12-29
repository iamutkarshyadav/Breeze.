import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IMAGES } from '@/assets';
import { StickerBadge } from '@/components/StickerBadge';
import { MOCK_DISHES, MOCK_KITCHENS } from '@/data/mockData';
import { useCartStore, useLocationStore, useUiStore } from '@/store';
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

interface MapPinItem {
  dish: Dish;
  shortLabel: string;
  topPct: number;
  leftPct: number;
}

const MAP_PINS: MapPinItem[] = [
  {
    dish: MOCK_DISHES.find((d) => d.id === 'd-idli')!,
    shortLabel: 'Idli',
    topPct: 16,
    leftPct: 6,
  },
  {
    dish: MOCK_DISHES.find((d) => d.id === 'd-veg-roll')!,
    shortLabel: 'Roll',
    topPct: 26,
    leftPct: 58,
  },
  {
    dish: MOCK_DISHES.find((d) => d.id === 'd-biryani-bowl')!,
    shortLabel: 'Biryani',
    topPct: 58,
    leftPct: 12,
  },
  {
    dish: MOCK_DISHES.find((d) => d.id === 'd-dosa')!,
    shortLabel: 'Dosa',
    topPct: 69,
    leftPct: 54,
  },
];

/**
 * Screens 13 & 14: City Plate Interactive Food Map + Pin Selected Dish Preview Sheet
 */
export default function CityPlateScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const selectedPin = useLocationStore((s) => s.selectedPin);
  const addItem = useCartStore((s) => s.addItem);
  const showToast = useUiStore((s) => s.showToast);

  const [selectedDishId, setSelectedDishId] = useState<string | null>(null);

  const activeDish = selectedDishId
    ? MAP_PINS.find((p) => p.dish.id === selectedDishId)?.dish ?? null
    : null;

  const areaShort = selectedPin.areaName.split('·')[0].trim();

  const handlePinPress = (dish: Dish) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setSelectedDishId((prev) => (prev === dish.id ? null : dish.id));
  };

  const handleAddActive = () => {
    if (!activeDish) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    const res = addItem(activeDish);
    if (res === 'added') {
      showToast(`Added ${activeDish.name}`);
    }
  };

  return (
    <View style={styles.root}>
      {/* Map Background */}
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={() => setSelectedDishId(null)}
      >
        <Image
          source={IMAGES.map_indiranagar}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />
      </Pressable>

      {/* Top Floating Header */}
      <View
        style={[
          styles.header,
          { paddingTop: Math.max(insets.top, 12) + 6 },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={styles.backCircle}
          accessibilityLabel="Back"
        >
          <MaterialIcons name="arrow-back" size={20} color={colors.ink} />
        </Pressable>

        <View style={styles.titlePill}>
          <Text style={styles.titlePillText} numberOfLines={1}>
            City Plate · {areaShort}
          </Text>
          <Text style={styles.kitchenCount}>
            {MOCK_KITCHENS.length} kitchens
          </Text>
        </View>
      </View>

      {/* Floating Dish Photo Pins */}
      {MAP_PINS.map((item) => {
        const isSelected = activeDish?.id === item.dish.id;
        return (
          <Pressable
            key={item.dish.id}
            onPress={() => handlePinPress(item.dish)}
            style={[
              styles.dishPin,
              {
                top: `${item.topPct}%`,
                left: `${item.leftPct}%`,
              },
              isSelected && styles.dishPinSelected,
            ]}
          >
            <Image
              source={IMAGES[item.dish.imageKey]}
              style={styles.pinThumb}
              contentFit="cover"
            />
            <Text
              style={[
                styles.pinText,
                isSelected && styles.pinTextSelected,
              ]}
            >
              {formatRupees(item.dish.price)} {item.shortLabel}
            </Text>
          </Pressable>
        );
      })}

      {/* Bottom Dock: Prompt (13) or Preview Sheet (14) */}
      {activeDish ? (
        <Animated.View
          key={activeDish.id}
          entering={SlideInDown.springify().damping(22).stiffness(240)}
          style={[
            styles.previewCard,
            { marginBottom: Math.max(insets.bottom, 16) },
          ]}
        >
          <Pressable
            onPress={() => router.push(`/kitchen/${activeDish.kitchenId}`)}
            style={styles.previewImageWrap}
          >
            <Image
              source={IMAGES[activeDish.imageKey]}
              style={styles.previewImage}
              contentFit="cover"
            />
            <StickerBadge
              label="NO MARKUP"
              variant="saffron"
              tiltDeg={-3}
              style={styles.previewSticker}
            />
          </Pressable>

          <View style={styles.previewFooter}>
            <Pressable
              onPress={() => router.push(`/kitchen/${activeDish.kitchenId}`)}
              style={styles.previewMeta}
            >
              <View style={styles.priceRow}>
                <Text style={styles.price}>
                  {formatRupees(activeDish.price)}
                </Text>
                <Text style={styles.strike}>
                  {formatRupees(activeDish.elsewherePrice)}
                </Text>
              </View>
              <Text style={styles.dishName} numberOfLines={1}>
                {activeDish.name}
              </Text>
              <Text style={styles.truthLine} numberOfLines={1}>
                {activeDish.kitchenName} · {activeDish.prepMins} min · Elsewhere{' '}
                {formatRupees(activeDish.elsewherePrice)}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleAddActive}
              style={({ pressed }) => [
                styles.addCircle,
                pressed && styles.pressed,
              ]}
              accessibilityLabel={`Add ${activeDish.name}`}
            >
              <MaterialIcons name="add" size={24} color={colors.onPrimary} />
            </Pressable>
          </View>
        </Animated.View>
      ) : (
        <View
          style={[
            styles.promptCard,
            { marginBottom: Math.max(insets.bottom, 16) },
          ]}
        >
          <View style={styles.promptTextWrap}>
            <Text style={styles.promptTitle}>Tap any dish pin</Text>
            <Text style={styles.promptSub}>
              Real menu prices delivered to your door
            </Text>
          </View>
          <Pressable
            onPress={() => handlePinPress(MAP_PINS[2].dish)}
            style={styles.locateBtn}
            accessibilityLabel="Highlight top dish"
          >
            <MaterialIcons name="my-location" size={20} color={colors.ink} />
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: spacing.pageMargin,
    zIndex: 10,
  },
  backCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titlePill: {
    flex: 1,
    height: 42,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titlePillText: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 13.5,
    color: colors.ink,
    flexShrink: 1,
  },
  kitchenCount: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.emerald,
    ...tabularStyle,
  },
  dishPin: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1.5,
    borderColor: colors.ink,
    borderRadius: radii.full,
    paddingVertical: 4,
    paddingLeft: 4,
    paddingRight: 12,
    zIndex: 10,
  },
  dishPinSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.ink,
    transform: [{ scale: 1.06 }],
  },
  pinThumb: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.surfaceContainer,
  },
  pinText: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 13,
    color: colors.emerald,
    ...tabularStyle,
  },
  pinTextSelected: {
    color: colors.ink,
  },
  promptCard: {
    marginHorizontal: spacing.pageMargin,
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    zIndex: 20,
  },
  promptTextWrap: {
    flex: 1,
  },
  promptTitle: {
    ...typography.titleMd,
    color: colors.ink,
  },
  promptSub: {
    ...typography.bodySm,
    color: colors.slate,
  },
  locateBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewCard: {
    marginHorizontal: spacing.pageMargin,
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderColor: colors.ink,
    overflow: 'hidden',
    zIndex: 20,
  },
  previewImageWrap: {
    height: 196,
    width: '100%',
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewSticker: {
    position: 'absolute',
    left: 12,
    top: 12,
  },
  previewFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 14,
  },
  previewMeta: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  price: {
    ...typography.priceMd,
    color: colors.emerald,
  },
  strike: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    color: colors.muted,
    textDecorationLine: 'line-through',
    ...tabularStyle,
  },
  dishName: {
    ...typography.titleMd,
    color: colors.ink,
  },
  truthLine: {
    ...typography.bodySm,
    color: colors.slate,
    ...tabularStyle,
  },
  addCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    transform: [{ scale: 0.94 }],
  },
});
