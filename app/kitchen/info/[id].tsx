import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MOCK_KITCHENS } from '@/data/mockData';
import {
  colors,
  fonts,
  radii,
  spacing,
  tabularStyle,
  typography,
} from '@/theme/tokens';

/**
 * Screen 26: Kitchen Info & Hygiene
 */
export default function KitchenInfoScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const kitchen =
    MOCK_KITCHENS.find((k) => k.id === id) ?? MOCK_KITCHENS[0];

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 8) }]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backCircle}
          accessibilityLabel="Back"
        >
          <MaterialIcons name="arrow-back" size={20} color={colors.ink} />
        </Pressable>
        <Text style={styles.headerTitle}>Kitchen Info & Hygiene</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.card}>
          <View style={styles.titleRow}>
            <Text style={styles.kitchenName}>{kitchen.name}</Text>
            <View style={styles.verifiedBadge}>
              <Text style={styles.verifiedText}>FSSAI VERIFIED</Text>
            </View>
          </View>
          <Text style={styles.address}>{kitchen.address}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Hygiene & Packaging</Text>

          <View style={styles.infoRow}>
            <MaterialIcons name="verified" size={20} color={colors.emerald} />
            <View style={styles.infoTextWrap}>
              <Text style={styles.infoLabel}>FSSAI License No.</Text>
              <Text style={styles.infoValue}>{kitchen.fssaiLicense}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <MaterialIcons name="inventory-2" size={20} color={colors.emerald} />
            <View style={styles.infoTextWrap}>
              <Text style={styles.infoLabel}>Tamper-Evident Bag Seal</Text>
              <Text style={styles.infoValue}>
                Every order leaves sealed with paper tape.
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <MaterialIcons name="schedule" size={20} color={colors.emerald} />
            <View style={styles.infoTextWrap}>
              <Text style={styles.infoLabel}>Kitchen Hours</Text>
              <Text style={styles.infoValue}>{kitchen.openHours} daily</Text>
            </View>
          </View>
        </View>

        <View style={styles.emeraldCallout}>
          <Text style={styles.calloutLabel}>ZERO APP TAX</Text>
          <Text style={styles.calloutText}>
            Menu prices at {kitchen.name} are direct kitchen prices with zero
            aggregator markup.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Kitchen Notes</Text>
          {kitchen.highlights.map((item) => (
            <View key={item} style={styles.bulletRow}>
              <MaterialIcons name="check" size={16} color={colors.emerald} />
              <Text style={styles.bulletText}>{item}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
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
  },
  body: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 8,
    paddingBottom: 32,
    gap: 14,
  },
  card: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: 16,
    gap: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  kitchenName: {
    ...typography.headlineMd,
    color: colors.ink,
    flex: 1,
  },
  verifiedBadge: {
    backgroundColor: colors.emeraldTint,
    borderRadius: radii.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  verifiedText: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 10.5,
    color: colors.emerald,
  },
  address: {
    ...typography.bodyMd,
    color: colors.slate,
  },
  sectionTitle: {
    ...typography.titleMd,
    color: colors.ink,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingTop: 2,
  },
  infoTextWrap: {
    flex: 1,
    gap: 2,
  },
  infoLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 13.5,
    color: colors.ink,
  },
  infoValue: {
    ...typography.bodySm,
    color: colors.slate,
    ...tabularStyle,
  },
  emeraldCallout: {
    backgroundColor: colors.emeraldTint,
    borderWidth: 1,
    borderColor: colors.emeraldBorder,
    borderRadius: radii.lg,
    padding: 16,
    gap: 6,
  },
  calloutLabel: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 11.5,
    letterSpacing: 0.4,
    color: colors.emerald,
  },
  calloutText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.ink,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bulletText: {
    ...typography.bodyMd,
    color: colors.slate,
    flex: 1,
  },
});
