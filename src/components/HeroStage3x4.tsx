import React, { useState } from 'react';
import {
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { MaterialIcons } from '@expo/vector-icons';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  FadeIn,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { IMAGES } from '@/assets';
import { StickerBadge } from '@/components/StickerBadge';
import { useCartStore, useUiStore, type HeroMode } from '@/store';
import type { Dish } from '@/types';
import {
  colors,
  fonts,
  formatRupees,
  motion,
  radii,
  spacing,
  tabularStyle,
  typography,
} from '@/theme/tokens';

interface HeroStage3x4Props {
  mode: HeroMode;
  onModeChange: (mode: HeroMode) => void;
  billPeelDish: Dish;
  cravingDishes: Dish[];
  onOpenDishKitchen: (dish: Dish) => void;
}

export function HeroStage3x4({
  mode,
  onModeChange,
  billPeelDish,
  cravingDishes,
  onOpenDishKitchen,
}: HeroStage3x4Props) {
  const addItem = useCartStore((s) => s.addItem);
  const showToast = useUiStore((s) => s.showToast);

  // Bill-Peel slider state
  const [stageWidth, setStageWidth] = useState(358);
  const peelRatio = useSharedValue(0.5);
  const peelStart = useSharedValue(0.5);

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0) setStageWidth(w);
  };

  const billPeelGesture = Gesture.Pan()
    .onStart(() => {
      peelStart.value = peelRatio.value;
    })
    .onUpdate((e) => {
      const next = peelStart.value + e.translationX / Math.max(stageWidth, 1);
      peelRatio.value = Math.max(0.18, Math.min(0.82, next));
    });

  const leftOverlayStyle = useAnimatedStyle(() => ({
    width: `${peelRatio.value * 100}%`,
  }));

  const dividerStyle = useAnimatedStyle(() => ({
    left: `${peelRatio.value * 100}%`,
  }));

  // Craving Deck swipe state
  const [deckIndex, setDeckIndex] = useState(0);
  const cardX = useSharedValue(0);
  const cardY = useSharedValue(0);

  const currentCard = cravingDishes[deckIndex % cravingDishes.length];
  const nextCard = cravingDishes[(deckIndex + 1) % cravingDishes.length];

  const advanceDeck = (added: boolean) => {
    if (added) {
      const res = addItem(currentCard);
      if (res === 'added') {
        showToast(`Added ${currentCard.name}`);
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    setDeckIndex((prev) => (prev + 1) % cravingDishes.length);
    cardX.value = 0;
    cardY.value = 0;
  };

  const deckGesture = Gesture.Pan()
    .onUpdate((e) => {
      cardX.value = e.translationX;
      cardY.value = Math.min(40, e.translationY);
    })
    .onEnd((e) => {
      if (e.translationY < -85) {
        cardY.value = withTiming(-320, { duration: 220 }, () => {
          runOnJS(advanceDeck)(true);
        });
      } else if (Math.abs(e.translationX) > 95) {
        const dir = e.translationX > 0 ? 1 : -1;
        cardX.value = withTiming(dir * 380, { duration: 220 }, () => {
          runOnJS(advanceDeck)(false);
        });
      } else {
        cardX.value = withSpring(0, motion.springSnappy);
        cardY.value = withSpring(0, motion.springSnappy);
      }
    });

  const deckCardStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: cardX.value },
      { translateY: cardY.value },
      { rotate: `${cardX.value * 0.04}deg` },
    ],
  }));

  const breezeTotal = billPeelDish.price + 25;
  const elsewhereTotal = billPeelDish.elsewherePrice + 145;
  const savedDiff = Math.max(0, elsewhereTotal - breezeTotal);

  return (
    <View style={styles.wrapper} onLayout={handleLayout}>
      {/* Compact Hero Mode Switcher */}
      <View style={styles.modeBar}>
        {(
          [
            { id: 'editorial', label: 'No App Tax' },
            { id: 'bill_peel', label: 'Bill-Peel' },
            { id: 'craving_deck', label: 'Swipe Deck' },
          ] as const
        ).map((tab) => {
          const active = mode === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                onModeChange(tab.id);
              }}
              style={[styles.modePill, active && styles.modePillActive]}
            >
              <Text
                style={[styles.modePillText, active && styles.modePillTextActive]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {mode === 'editorial' && (
        <Animated.View entering={FadeIn.duration(200)} style={styles.editorialCard}>
          <Pressable
            onPress={() => onOpenDishKitchen(billPeelDish)}
            style={styles.editorialTop}
          >
            <StickerBadge label="NO APP TAX" variant="saffron" tiltDeg={-3} />
            <Text style={styles.editorialHeadline}>
              Just good food.{'\n'}Zero app tax.
            </Text>
          </Pressable>

          <Pressable
            onPress={() => onOpenDishKitchen(billPeelDish)}
            style={styles.editorialImageWrap}
          >
            <Image
              source={IMAGES.hero_biryani}
              style={styles.editorialImage}
              contentFit="cover"
            />
          </Pressable>

          <View style={styles.editorialStrip}>
            <Text style={styles.stripItem}>No platform tax</Text>
            <View style={styles.stripDivider} />
            <Text style={styles.stripItem}>No bag fee</Text>
            <View style={styles.stripDivider} />
            <Text style={styles.stripItemEmerald}>Just dinner</Text>
          </View>
        </Animated.View>
      )}

      {mode === 'bill_peel' && (
        <Animated.View entering={FadeIn.duration(200)} style={styles.billPeelCard}>
          <GestureDetector gesture={billPeelGesture}>
            <View style={styles.billPeelStage}>
              {/* Right / Base Layer: Elsewhere Dark Truth */}
              <View style={styles.elsewhereLayer}>
                <Image
                  source={IMAGES.dum_biryani}
                  style={styles.peelBgImageDark}
                  contentFit="cover"
                />
                <View style={styles.elsewhereScrim}>
                  <View style={styles.elsewhereTop}>
                    <View style={styles.saffronTag}>
                      <Text style={styles.saffronTagText}>ELSEWHERE</Text>
                    </View>
                    <Text style={styles.elsewherePriceBig}>
                      {formatRupees(elsewhereTotal)}
                    </Text>
                    <Text style={styles.elsewhereDesc}>
                      Inflated menu + surge + packing + platform fee.
                    </Text>
                  </View>
                  <View style={styles.peelBottomDashedDark}>
                    <Text style={styles.bloatText}>
                      +{formatRupees(savedDiff)} bloat
                    </Text>
                  </View>
                </View>
              </View>

              {/* Left / Clipped Layer: Breeze. Honest White */}
              <Animated.View style={[styles.breezeLayer, leftOverlayStyle]}>
                <View style={[styles.breezeInner, { width: stageWidth }]}>
                  <Image
                    source={IMAGES.dum_biryani}
                    style={styles.peelBgImageLight}
                    contentFit="cover"
                  />
                  <View style={styles.breezeScrim}>
                    <View style={styles.breezeTop}>
                      <View style={styles.emeraldTag}>
                        <Text style={styles.emeraldTagText}>BREEZE. TOTAL</Text>
                      </View>
                      <Text style={styles.breezePriceBig}>
                        {formatRupees(breezeTotal)}
                      </Text>
                      <Text style={styles.breezeDesc}>
                        Menu price + ₹25 delivery. Zero platform tax.
                      </Text>
                    </View>
                    <View style={styles.peelBottomDashedLight}>
                      <Text style={styles.savedEmeraldText}>
                        {formatRupees(savedDiff)} saved
                      </Text>
                    </View>
                  </View>
                </View>
              </Animated.View>

              {/* Draggable Vertical Line & Handle */}
              <Animated.View style={[styles.dividerTrack, dividerStyle]}>
                <View style={styles.dividerLine} />
                <View style={styles.dragHandle}>
                  <MaterialIcons name="compare-arrows" size={14} color={colors.ink} />
                  <Text style={styles.dragHandleText}>Drag to compare</Text>
                </View>
              </Animated.View>
            </View>
          </GestureDetector>

          {/* Bottom Dish Action Row */}
          <View style={styles.billPeelFooter}>
            <View style={styles.footerText}>
              <Text style={styles.footerDishName} numberOfLines={1}>
                {billPeelDish.name}
              </Text>
              <Text style={styles.footerKitchen} numberOfLines={1}>
                {billPeelDish.kitchenName} · {billPeelDish.prepMins} min
              </Text>
            </View>
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                const res = addItem(billPeelDish);
                if (res === 'added') showToast(`Added ${billPeelDish.name}`);
              }}
              style={({ pressed }) => [
                styles.addPricePill,
                pressed && styles.btnPressed,
              ]}
            >
              <Text style={styles.addPricePillText}>
                Add · {formatRupees(billPeelDish.price)}
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      )}

      {mode === 'craving_deck' && (
        <Animated.View entering={FadeIn.duration(200)} style={styles.deckSection}>
          <Text style={styles.deckHeadline}>
            Still awake? Hot rolls without night surge.
          </Text>

          <View style={styles.deckContainer}>
            {/* Background Next Card */}
            <View style={[styles.deckCard, styles.deckCardBehind]}>
              <Image
                source={IMAGES[nextCard.imageKey]}
                style={styles.deckImage}
                contentFit="cover"
              />
            </View>

            {/* Foreground Interactive Swipe Card */}
            <GestureDetector gesture={deckGesture}>
              <Animated.View style={[styles.deckCard, deckCardStyle]}>
                <View style={styles.deckImageWrap}>
                  <Image
                    source={IMAGES[
                      currentCard.id === 'd-biryani-half'
                        ? 'hero_late_night_roll'
                        : currentCard.imageKey
                    ]}
                    style={styles.deckImage}
                    contentFit="cover"
                  />
                  <StickerBadge
                    label="ZERO NIGHT SURGE"
                    variant="saffron"
                    tiltDeg={-2}
                    style={styles.deckSticker}
                  />
                </View>

                <View style={styles.deckFooter}>
                  <View style={styles.deckMeta}>
                    <View style={styles.deckPriceRow}>
                      <Text style={styles.deckPrice}>
                        {formatRupees(currentCard.price)}
                      </Text>
                      <Text style={styles.deckStrike}>
                        {formatRupees(currentCard.elsewherePrice)}
                      </Text>
                    </View>
                    <Text style={styles.deckDishTitle} numberOfLines={1}>
                      {currentCard.name}
                    </Text>
                    <Text style={styles.deckKitchen} numberOfLines={1}>
                      {currentCard.kitchenName} · {currentCard.prepMins} min
                    </Text>
                  </View>

                  <Pressable
                    onPress={() => advanceDeck(true)}
                    style={({ pressed }) => [
                      styles.deckPlusBtn,
                      pressed && styles.btnPressed,
                    ]}
                  >
                    <MaterialIcons name="add" size={22} color={colors.onPrimary} />
                  </Pressable>
                </View>
              </Animated.View>
            </GestureDetector>
          </View>

          <Text style={styles.deckHint}>Swipe to skip · Up to bag</Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.md,
  },
  modeBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  modePillActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  modePillText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.slate,
  },
  modePillTextActive: {
    color: colors.onInk,
  },

  // Editorial 05
  editorialCard: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.outline,
    overflow: 'hidden',
  },
  editorialTop: {
    backgroundColor: '#66635D',
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 20,
    gap: 12,
  },
  editorialHeadline: {
    fontFamily: fonts.displayExtraBold,
    fontSize: 30,
    lineHeight: 33,
    letterSpacing: -0.6,
    color: colors.onInk,
  },
  editorialImageWrap: {
    width: '100%',
    height: 252,
    backgroundColor: colors.surface,
  },
  editorialImage: {
    width: '100%',
    height: '100%',
  },
  editorialStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: colors.outline,
    backgroundColor: colors.surfaceContainer,
  },
  stripItem: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.ink,
  },
  stripItemEmerald: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.emerald,
  },
  stripDivider: {
    width: 1,
    height: 14,
    backgroundColor: colors.outline,
  },

  // Bill-Peel 06
  billPeelCard: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.outline,
    overflow: 'hidden',
  },
  billPeelStage: {
    height: 360,
    position: 'relative',
    overflow: 'hidden',
  },
  elsewhereLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#191918',
  },
  peelBgImageDark: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.22,
  },
  elsewhereScrim: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  elsewhereTop: {
    alignItems: 'flex-end',
    maxWidth: '48%',
    gap: 6,
  },
  saffronTag: {
    backgroundColor: colors.saffron,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
  },
  saffronTagText: {
    fontFamily: fonts.displayExtraBold,
    fontSize: 10,
    color: colors.ink,
  },
  elsewherePriceBig: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 28,
    lineHeight: 32,
    color: colors.onInk,
    textDecorationLine: 'line-through',
    ...tabularStyle,
  },
  elsewhereDesc: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    lineHeight: 16,
    color: '#D4D4D8',
    textAlign: 'right',
  },
  peelBottomDashedDark: {
    width: '44%',
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderTopColor: 'rgba(255,255,255,0.28)',
    paddingTop: 10,
    alignItems: 'flex-end',
  },
  bloatText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.saffron,
    ...tabularStyle,
  },
  breezeLayer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    overflow: 'hidden',
    backgroundColor: '#FAF9F5',
  },
  breezeInner: {
    height: '100%',
    position: 'relative',
  },
  peelBgImageLight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.16,
  },
  breezeScrim: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  breezeTop: {
    alignItems: 'flex-start',
    maxWidth: '48%',
    gap: 6,
  },
  emeraldTag: {
    backgroundColor: colors.emeraldTint,
    borderWidth: 1,
    borderColor: colors.emeraldBorder,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
  },
  emeraldTagText: {
    fontFamily: fonts.displayExtraBold,
    fontSize: 10,
    color: colors.emerald,
  },
  breezePriceBig: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 28,
    lineHeight: 32,
    color: colors.emerald,
    ...tabularStyle,
  },
  breezeDesc: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.slate,
  },
  peelBottomDashedLight: {
    width: '44%',
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderTopColor: colors.outline,
    paddingTop: 10,
  },
  savedEmeraldText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.emerald,
    ...tabularStyle,
  },
  dividerTrack: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -1,
  },
  dividerLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.ink,
  },
  dragHandle: {
    backgroundColor: colors.primary,
    borderWidth: 1.5,
    borderColor: colors.ink,
    borderRadius: radii.full,
    paddingHorizontal: 12,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    width: 132,
    justifyContent: 'center',
  },
  dragHandleText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    color: colors.ink,
  },
  billPeelFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.outline,
  },
  footerText: {
    flex: 1,
    minWidth: 0,
  },
  footerDishName: {
    ...typography.titleMd,
    color: colors.ink,
  },
  footerKitchen: {
    ...typography.bodySm,
    color: colors.slate,
  },
  addPricePill: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radii.full,
  },
  addPricePillText: {
    ...typography.labelSm,
    color: colors.onPrimary,
    ...tabularStyle,
  },
  btnPressed: {
    transform: [{ scale: 0.95 }],
  },

  // Craving Deck 07
  deckSection: {
    gap: spacing.md,
  },
  deckHeadline: {
    ...typography.headlineMd,
    color: colors.ink,
  },
  deckContainer: {
    height: 368,
    position: 'relative',
  },
  deckCard: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.ink,
    overflow: 'hidden',
  },
  deckCardBehind: {
    transform: [{ scale: 0.96 }, { translateY: 10 }],
    borderColor: colors.outline,
    opacity: 0.72,
  },
  deckImageWrap: {
    flex: 1,
    position: 'relative',
    backgroundColor: colors.nightCanvas,
  },
  deckImage: {
    width: '100%',
    height: '100%',
  },
  deckSticker: {
    position: 'absolute',
    left: 14,
    top: 14,
  },
  deckFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: colors.surfaceContainer,
  },
  deckMeta: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  deckPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  deckPrice: {
    ...typography.priceMd,
    color: colors.emerald,
  },
  deckStrike: {
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    color: colors.muted,
    textDecorationLine: 'line-through',
    ...tabularStyle,
  },
  deckDishTitle: {
    ...typography.titleMd,
    color: colors.ink,
  },
  deckKitchen: {
    ...typography.bodySm,
    color: colors.slate,
  },
  deckPlusBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deckHint: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 12,
    color: colors.slate,
    textAlign: 'center',
  },
});
