import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { orderService } from '@/services';
import { useOrderStore, useUiStore } from '@/store';
import {
  colors,
  fonts,
  formatRupees,
  radii,
  spacing,
  tabularStyle,
  typography,
} from '@/theme/tokens';

const RATING_TAGS = [
  'Hot & fresh',
  'Generous portion',
  'Clean packaging',
  'Exact price',
];

/**
 * Screen 37: Order Delivered & Rating Sheet
 */
export default function OrderRatingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const order = useOrderStore((s) =>
    s.orders.find((o) => o.id === id) ?? s.orders[0]
  );
  const rateOrder = useOrderStore((s) => s.rateOrder);
  const showToast = useUiStore((s) => s.showToast);

  const [stars, setStars] = useState(4);
  const [selectedTags, setSelectedTags] = useState<string[]>(['Hot & fresh']);
  const [riderThumb, setRiderThumb] = useState<'up' | 'down' | null>('up');

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async () => {
    await orderService.submitRating(order.id, stars, selectedTags, '');
    rateOrder(order.id, stars, selectedTags, '');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    showToast('Thanks for rating your meal');
    router.replace('/(tabs)/home');
  };

  const itemsText = order.items.map((i) => i.name).join(' & ');

  return (
    <View
      style={[
        styles.root,
        {
          paddingTop: Math.max(insets.top, 12) + 8,
          paddingBottom: Math.max(insets.bottom, 16) + 12,
        },
      ]}
    >
      <View style={styles.topRow}>
        <Text style={styles.brand}>Breeze.</Text>
        <Pressable
          onPress={() => router.replace('/(tabs)/home')}
          style={styles.closeCircle}
        >
          <MaterialIcons name="close" size={20} color={colors.ink} />
        </Pressable>
      </View>

      <View style={styles.content}>
        <View style={styles.deliveredCard}>
          <Text style={styles.deliveredTag}>DELIVERED</Text>
          <Text style={styles.deliveredTitle}>Enjoy your meal.</Text>
          <Text style={styles.deliveredSaved}>
            You saved {formatRupees(order.bill.totalSavings)} on this order.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.question}>How was {order.kitchenName}?</Text>
          <Text style={styles.itemsSub} numberOfLines={1}>
            {itemsText}
          </Text>

          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((value) => {
              const filled = value <= stars;
              return (
                <Pressable
                  key={value}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
                      () => {}
                    );
                    setStars(value);
                  }}
                  style={[styles.starBox, filled && styles.starBoxFilled]}
                >
                  <MaterialIcons
                    name={filled ? 'star' : 'star-border'}
                    size={24}
                    color={filled ? colors.ink : colors.muted}
                  />
                </Pressable>
              );
            })}
          </View>

          <View style={styles.tagsWrap}>
            {RATING_TAGS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <Pressable
                  key={tag}
                  onPress={() => toggleTag(tag)}
                  style={[styles.tagPill, active && styles.tagPillActive]}
                >
                  <Text
                    style={[
                      styles.tagText,
                      active && styles.tagTextActive,
                    ]}
                  >
                    {tag}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.riderCard}>
          <View>
            <Text style={styles.riderTitle}>Delivery by {order.riderName}</Text>
            <Text style={styles.riderSub}>Arrived on time</Text>
          </View>
          <View style={styles.thumbRow}>
            <Pressable
              onPress={() => setRiderThumb('up')}
              style={[
                styles.thumbBtn,
                riderThumb === 'up' && styles.thumbBtnActive,
              ]}
            >
              <MaterialIcons
                name="thumb-up"
                size={18}
                color={riderThumb === 'up' ? colors.onInk : colors.slate}
              />
            </Pressable>
            <Pressable
              onPress={() => setRiderThumb('down')}
              style={[
                styles.thumbBtn,
                riderThumb === 'down' && styles.thumbBtnDown,
              ]}
            >
              <MaterialIcons
                name="thumb-down"
                size={18}
                color={riderThumb === 'down' ? colors.onInk : colors.slate}
              />
            </Pressable>
          </View>
        </View>
      </View>

      <Pressable onPress={handleSubmit} style={styles.primaryBtn}>
        <Text style={styles.primaryBtnText}>Submit Rating</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.pageMargin,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    fontFamily: fonts.displayExtraBold,
    fontSize: 22,
    color: colors.ink,
  },
  closeCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    gap: 14,
  },
  deliveredCard: {
    backgroundColor: colors.emeraldTint,
    borderWidth: 1,
    borderColor: colors.emeraldBorder,
    borderRadius: radii.xl,
    padding: 20,
    alignItems: 'center',
    gap: 4,
  },
  deliveredTag: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 11.5,
    letterSpacing: 0.5,
    color: colors.emerald,
  },
  deliveredTitle: {
    ...typography.headlineLg,
    color: colors.ink,
  },
  deliveredSaved: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.emerald,
    ...tabularStyle,
  },
  card: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: 16,
    gap: 10,
  },
  question: {
    ...typography.titleMd,
    color: colors.ink,
  },
  itemsSub: {
    ...typography.bodySm,
    color: colors.slate,
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 6,
  },
  starBox: {
    flex: 1,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  starBoxFilled: {
    backgroundColor: colors.saffron,
    borderColor: colors.ink,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  tagPillActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  tagText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.ink,
  },
  tagTextActive: {
    color: colors.onInk,
  },
  riderCard: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  riderTitle: {
    ...typography.titleSm,
    color: colors.ink,
  },
  riderSub: {
    ...typography.bodySm,
    color: colors.slate,
  },
  thumbRow: {
    flexDirection: 'row',
    gap: 10,
  },
  thumbBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbBtnActive: {
    backgroundColor: colors.emerald,
    borderColor: colors.emerald,
  },
  thumbBtnDown: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 15,
    alignItems: 'center',
  },
  primaryBtnText: {
    ...typography.labelLg,
    color: colors.onPrimary,
  },
});
