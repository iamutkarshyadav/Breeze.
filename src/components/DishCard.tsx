import React from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { MaterialIcons } from '@expo/vector-icons';
import { IMAGES } from '@/assets';
import { useCartStore, useUiStore } from '@/store';
import type { Dish } from '@/types';
import {
  colors,
  fonts,
  formatRupees,
  motion,
  radii,
  tabularStyle,
  typography,
} from '@/theme/tokens';

interface DishCardProps {
  dish: Dish;
  onPress?: (dish: Dish) => void;
  style?: ViewStyle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function DishCard({ dish, onPress, style }: DishCardProps) {
  const quantity = useCartStore((s) =>
    s.items
      .filter((i) => i.dishId === dish.id)
      .reduce((sum, i) => sum + i.quantity, 0)
  );
  const addItem = useCartStore((s) => s.addItem);
  const decrementDish = useCartStore((s) => s.decrementDish);
  const showToast = useUiStore((s) => s.showToast);

  const scale = useSharedValue(1);

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, motion.springSnappy);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, motion.springSnappy);
  };

  const handleAdd = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const result = addItem(dish);
    if (result === 'added' && quantity === 0) {
      showToast(`Added ${dish.name}`);
    }
  };

  const handleDecrement = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    decrementDish(dish.id);
  };

  return (
    <AnimatedPressable
      onPress={() => onPress?.(dish)}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.card, cardAnimatedStyle, style]}
    >
      {/* 4:3 Studio Food Image + Morphing Add Button */}
      <View style={styles.imageBox}>
        <Image
          source={IMAGES[dish.imageKey]}
          style={styles.image}
          contentFit="cover"
          transition={180}
        />

        {quantity === 0 ? (
          <Animated.View
            entering={FadeIn.duration(120)}
            exiting={FadeOut.duration(90)}
            style={styles.actionAnchor}
          >
            <Pressable
              onPress={handleAdd}
              hitSlop={6}
              accessibilityLabel={`Add ${dish.name}`}
              style={({ pressed }) => [
                styles.plusBtn,
                pressed && styles.btnPressed,
              ]}
            >
              <MaterialIcons name="add" size={22} color={colors.onPrimary} />
            </Pressable>
          </Animated.View>
        ) : (
          <Animated.View
            entering={FadeIn.duration(120)}
            exiting={FadeOut.duration(90)}
            style={styles.actionAnchor}
          >
            <View style={styles.stepper}>
              <Pressable
                onPress={handleDecrement}
                hitSlop={6}
                accessibilityLabel={`Remove one ${dish.name}`}
                style={styles.stepperBtn}
              >
                <MaterialIcons name="remove" size={16} color={colors.onInk} />
              </Pressable>
              <Text style={styles.stepperCount}>{quantity}</Text>
              <Pressable
                onPress={handleAdd}
                hitSlop={6}
                accessibilityLabel={`Add one more ${dish.name}`}
                style={styles.stepperBtn}
              >
                <MaterialIcons name="add" size={16} color={colors.onInk} />
              </Pressable>
            </View>
          </Animated.View>
        )}
      </View>

      {/* Strict Uniform Content Block */}
      <View style={styles.content}>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatRupees(dish.price)}</Text>
          <Text style={styles.elsewhereStrike}>
            {formatRupees(dish.elsewherePrice)}
          </Text>
        </View>
        <Text style={styles.title} numberOfLines={1}>
          {dish.name}
        </Text>
        <Text style={styles.truthLine} numberOfLines={1}>
          {dish.kitchenName} · Elsewhere {formatRupees(dish.elsewherePrice)}
        </Text>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    overflow: 'hidden',
  },
  imageBox: {
    width: '100%',
    aspectRatio: 4 / 3,
    backgroundColor: colors.surfaceMuted,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  actionAnchor: {
    position: 'absolute',
    right: 8,
    bottom: 8,
  },
  plusBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(17,17,17,0.1)',
  },
  btnPressed: {
    transform: [{ scale: 0.92 }],
  },
  stepper: {
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.ink,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    gap: 8,
  },
  stepperBtn: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperCount: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 13,
    lineHeight: 16,
    color: colors.onInk,
    minWidth: 12,
    textAlign: 'center',
    ...tabularStyle,
  },
  content: {
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 12,
    gap: 2,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  price: {
    ...typography.priceMd,
    color: colors.emerald,
  },
  elsewhereStrike: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.muted,
    textDecorationLine: 'line-through',
    ...tabularStyle,
  },
  title: {
    ...typography.titleSm,
    color: colors.ink,
    marginTop: 2,
  },
  truthLine: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    lineHeight: 15,
    color: colors.slate,
    ...tabularStyle,
  },
});
