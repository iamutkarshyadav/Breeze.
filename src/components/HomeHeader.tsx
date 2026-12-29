import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { MaterialIcons } from '@expo/vector-icons';
import { useLocationStore, useUiStore } from '@/store';
import { colors, fonts, radii, spacing } from '@/theme/tokens';

export function HomeHeader() {
  const router = useRouter();
  const selectedPin = useLocationStore((s) => s.selectedPin);
  const pureVegMode = useUiStore((s) => s.pureVegMode);
  const togglePureVegMode = useUiStore((s) => s.togglePureVegMode);

  const areaShort = selectedPin.areaName.split('·')[0].trim();

  const handleToggleVeg = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    togglePureVegMode();
  };

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => router.push('/onboarding/map')}
        style={styles.locationBtn}
        hitSlop={6}
      >
        <Text style={styles.locationText} numberOfLines={1}>
          {areaShort}
        </Text>
        <MaterialIcons name="keyboard-arrow-down" size={18} color={colors.ink} />
      </Pressable>

      <Pressable
        onPress={() => router.push('/search')}
        style={styles.searchPill}
      >
        <MaterialIcons name="search" size={17} color={colors.muted} />
        <Text style={styles.searchText} numberOfLines={1}>
          {pureVegMode ? 'Search pure veg dishes' : 'Search biryani, dosa, rolls'}
        </Text>
      </Pressable>

      <Pressable
        onPress={handleToggleVeg}
        accessibilityRole="switch"
        accessibilityState={{ checked: pureVegMode }}
        accessibilityLabel="Pure veg filter"
        style={[styles.vegPill, pureVegMode && styles.vegPillActive]}
      >
        <Text style={[styles.vegText, pureVegMode && styles.vegTextActive]}>
          VEG
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: spacing.headerHeight,
    paddingHorizontal: spacing.pageMargin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
  },
  locationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    maxWidth: 112,
  },
  locationText: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 15,
    color: colors.ink,
    flexShrink: 1,
  },
  searchPill: {
    flex: 1,
    height: 38,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  searchText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12.5,
    color: colors.muted,
    flex: 1,
  },
  vegPill: {
    height: 34,
    paddingHorizontal: 11,
    borderRadius: radii.sm + 4,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vegPillActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  vegText: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 11,
    letterSpacing: 0.4,
    color: colors.ink,
  },
  vegTextActive: {
    color: colors.onInk,
    textDecorationLine: 'underline',
  },
});
