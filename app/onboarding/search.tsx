import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { locationService } from '@/services';
import { useLocationStore } from '@/store';
import type { LocationPin } from '@/types';
import { colors, fonts, radii, spacing, tabularStyle, typography } from '@/theme/tokens';

export default function AreaSearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const setPin = useLocationStore((s) => s.setPin);
  const selectedPin = useLocationStore((s) => s.selectedPin);

  const [query, setQuery] = useState('Indiranagar');
  const [results, setResults] = useState<LocationPin[]>([]);

  useEffect(() => {
    let active = true;
    locationService.searchLocations(query).then((rows) => {
      if (active) setResults(rows);
    });
    return () => {
      active = false;
    };
  }, [query]);

  const handleSelect = (pin: LocationPin) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setPin(pin);
    router.back();
  };

  return (
    <View
      style={[
        styles.container,
        { paddingTop: Math.max(insets.top, 12), paddingBottom: insets.bottom },
      ]}
    >
      {/* Top Search Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityLabel="Back to map"
          style={styles.backBtn}
        >
          <MaterialIcons name="arrow-back" size={20} color={colors.ink} />
        </Pressable>

        <View style={styles.inputWrap}>
          <MaterialIcons name="search" size={18} color={colors.ink} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            autoFocus
            placeholder="Search street, area, or landmark"
            placeholderTextColor={colors.muted}
            style={styles.input}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <Pressable
              onPress={() => setQuery('')}
              hitSlop={8}
              accessibilityLabel="Clear search"
            >
              <MaterialIcons name="close" size={18} color={colors.muted} />
            </Pressable>
          )}
        </View>
      </View>

      {/* Autocomplete Rows */}
      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No streets matched "{query}"</Text>
            <Text style={styles.emptySub}>
              Try Indiranagar, Koramangala, Domlur, or Whitefield.
            </Text>
          </View>
        }
        renderItem={({ item, index }) => {
          const isHighlighted = index === 0 || item.id === selectedPin.id;
          return (
            <Pressable
              onPress={() => handleSelect(item)}
              style={({ pressed }) => [
                styles.row,
                pressed && styles.rowPressed,
              ]}
            >
              <View style={styles.rowLeft}>
                <MaterialIcons
                  name={item.serviceable ? 'location-on' : 'location-off'}
                  size={20}
                  color={
                    !item.serviceable
                      ? colors.muted
                      : isHighlighted
                      ? colors.primary
                      : colors.slate
                  }
                  style={styles.pinIcon}
                />
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle} numberOfLines={1}>
                    {item.label}
                  </Text>
                  <Text style={styles.rowSub} numberOfLines={1}>
                    {item.subLabel}
                  </Text>
                </View>
              </View>
              <Text style={styles.distance}>
                {item.distanceKm.toFixed(1)} km
              </Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surfaceContainer,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.outline,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.ink,
    borderRadius: radii.full,
    paddingHorizontal: 14,
    height: 44,
  },
  input: {
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    color: colors.ink,
    paddingVertical: 0,
  },
  listContent: {
    paddingHorizontal: spacing.pageMargin,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.lg,
  },
  rowPressed: {
    opacity: 0.65,
  },
  rowLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    minWidth: 0,
  },
  pinIcon: {
    marginTop: 2,
  },
  rowText: {
    flex: 1,
    minWidth: 0,
  },
  rowTitle: {
    ...typography.titleSm,
    color: colors.ink,
  },
  rowSub: {
    ...typography.bodySm,
    color: colors.slate,
    marginTop: 2,
  },
  distance: {
    ...typography.bodySm,
    fontFamily: fonts.bodySemiBold,
    color: colors.slate,
    ...tabularStyle,
  },
  separator: {
    height: 1,
    backgroundColor: colors.outline,
  },
  empty: {
    paddingVertical: 48,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    ...typography.titleMd,
    color: colors.ink,
  },
  emptySub: {
    ...typography.bodySm,
    color: colors.slate,
  },
});
