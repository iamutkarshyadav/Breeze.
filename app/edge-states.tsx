import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUiStore } from '@/store';
import { colors, fonts, radii, spacing, typography } from '@/theme/tokens';

/**
 * Screen 40: System Edge States — Empty Bag, Payment Failed, Offline
 */
export default function EdgeStatesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const showToast = useUiStore((s) => s.showToast);

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 8) }]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Pressable onPress={() => router.back()} style={styles.iconCircle}>
            <MaterialIcons name="arrow-back" size={20} color={colors.ink} />
          </Pressable>
          <Text style={styles.headerTitle}>System States</Text>
        </View>
        <Text style={styles.headerMeta}>3 edge states</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* 1. Empty Bag */}
        <View style={styles.card}>
          <View style={styles.iconBubble}>
            <MaterialIcons name="shopping-bag" size={26} color={colors.ink} />
          </View>
          <Text style={styles.cardTitle}>Your bag is empty</Text>
          <Text style={styles.cardDesc}>
            Add dishes from kitchens near Indiranagar with zero app tax.
          </Text>
          <Pressable
            onPress={() => router.replace('/(tabs)/home')}
            style={styles.primaryBtn}
          >
            <Text style={styles.primaryBtnText}>Browse Kitchens</Text>
          </Pressable>
        </View>

        {/* 2. Payment Failed */}
        <View style={[styles.card, styles.cardHighlighted]}>
          <View style={[styles.iconBubble, styles.iconBubbleSaffron]}>
            <MaterialIcons name="error-outline" size={26} color={colors.ink} />
          </View>
          <Text style={styles.cardTitle}>Payment could not complete</Text>
          <Text style={styles.cardDesc}>
            No money was deducted. Retry ₹185 via UPI or choose another handle.
          </Text>
          <Pressable
            onPress={() => router.push('/checkout/payment')}
            style={styles.primaryBtn}
          >
            <Text style={styles.primaryBtnText}>Retry UPI Payment</Text>
          </Pressable>
        </View>

        {/* 3. No Internet Connection */}
        <View style={styles.card}>
          <View style={styles.iconBubble}>
            <MaterialIcons name="wifi-off" size={26} color={colors.ink} />
          </View>
          <Text style={styles.cardTitle}>No internet connection</Text>
          <Text style={styles.cardDesc}>
            Check your mobile data or Wi-Fi and try again.
          </Text>
          <Pressable
            onPress={() => showToast('Retrying request')}
            style={styles.inkBtn}
          >
            <Text style={styles.inkBtnText}>Try Again</Text>
          </Pressable>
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
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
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
  headerTitle: {
    ...typography.headlineMd,
    color: colors.ink,
  },
  headerMeta: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 12.5,
    color: colors.slate,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 8,
    paddingBottom: 32,
    gap: 14,
  },
  card: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.outline,
    padding: 22,
    alignItems: 'center',
    gap: 10,
  },
  cardHighlighted: {
    borderColor: colors.ink,
    borderWidth: 1.5,
  },
  iconBubble: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBubbleSaffron: {
    backgroundColor: colors.saffron,
    borderColor: colors.ink,
  },
  cardTitle: {
    ...typography.titleLg,
    color: colors.ink,
    textAlign: 'center',
  },
  cardDesc: {
    ...typography.bodyMd,
    color: colors.slate,
    textAlign: 'center',
    lineHeight: 20,
  },
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingHorizontal: 22,
    paddingVertical: 12,
    marginTop: 4,
  },
  primaryBtnText: {
    ...typography.labelLg,
    color: colors.onPrimary,
  },
  inkBtn: {
    backgroundColor: colors.ink,
    borderRadius: radii.md,
    paddingHorizontal: 22,
    paddingVertical: 12,
    marginTop: 4,
  },
  inkBtnText: {
    ...typography.labelLg,
    color: colors.onInk,
  },
});
