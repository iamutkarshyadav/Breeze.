import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { authService } from '@/services';
import {
  useAuthStore,
  useLocationStore,
  useOrderStore,
  useUiStore,
} from '@/store';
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
 * Screen 39: Account & Savings Hub ("₹1,420 saved")
 */
export default function AccountScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const profile = useAuthStore((s) => s.profile);
  const logout = useAuthStore((s) => s.logout);
  const selectedPin = useLocationStore((s) => s.selectedPin);
  const ordersCount = useOrderStore((s) => s.orders.length);
  const showToast = useUiStore((s) => s.showToast);

  const areaShort = selectedPin.areaName.split('·')[0].trim();

  const handleSignOut = async () => {
    await authService.signOut();
    logout();
    showToast('Signed out');
  };

  const rows: {
    icon: keyof typeof MaterialIcons.glyphMap;
    title: string;
    sub: string;
    onPress: () => void;
  }[] = [
    {
      icon: 'location-on',
      title: 'Saved Addresses',
      sub: `Home · ${areaShort}`,
      onPress: () => router.push('/checkout/address'),
    },
    {
      icon: 'account-balance-wallet',
      title: 'UPI & Payment Methods',
      sub: 'Google Pay linked (₹0 gateway fee)',
      onPress: () => router.push('/checkout/payment'),
    },
    {
      icon: 'receipt-long',
      title: 'Past Orders & Invoices',
      sub: `${ordersCount} delivered orders`,
      onPress: () => router.push('/(tabs)/again'),
    },
    {
      icon: 'layers',
      title: 'System Edge States',
      sub: 'Empty bag, payment retry, offline view',
      onPress: () => router.push('/edge-states'),
    },
    {
      icon: 'headset-mic',
      title: 'Help & Support',
      sub: 'Order issues and refunds',
      onPress: () => showToast('Support team is available 7 AM – 3 AM'),
    },
  ];

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 8) }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Account</Text>
        <Text style={styles.phoneText}>
          {profile.phone || '+91 98450 12345'}
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Total Saved Hero Card */}
        <View style={styles.savingsCard}>
          <Text style={styles.savingsTag}>TOTAL SAVED WITH BREEZE</Text>
          <Text style={styles.savingsAmount}>
            {formatRupees(profile.totalSaved)} saved
          </Text>
          <Text style={styles.savingsSub}>
            Across {Math.max(profile.ordersCount, ordersCount)} orders with zero
            platform tax or bag charges.
          </Text>
        </View>

        {/* Menu Rows */}
        <View style={styles.menuCard}>
          {rows.map((row, idx) => (
            <Pressable
              key={row.title}
              onPress={row.onPress}
              style={[styles.menuRow, idx > 0 && styles.menuDivider]}
            >
              <View style={styles.menuLeft}>
                <MaterialIcons name={row.icon} size={20} color={colors.ink} />
                <View style={styles.menuText}>
                  <Text style={styles.menuTitle}>{row.title}</Text>
                  <Text style={styles.menuSub}>{row.sub}</Text>
                </View>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={20}
                color={colors.slate}
              />
            </Pressable>
          ))}
        </View>

        <Pressable onPress={handleSignOut} style={styles.signOutBtn}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </Pressable>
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
  headerTitle: {
    ...typography.headlineMd,
    color: colors.ink,
  },
  phoneText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 12.5,
    color: colors.slate,
    ...tabularStyle,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 8,
    paddingBottom: 32,
    gap: 16,
  },
  savingsCard: {
    backgroundColor: colors.emeraldTint,
    borderWidth: 1,
    borderColor: colors.emeraldBorder,
    borderRadius: radii.xl,
    padding: 20,
    gap: 6,
  },
  savingsTag: {
    fontFamily: fonts.bodyExtraBold,
    fontSize: 11.5,
    letterSpacing: 0.4,
    color: colors.emerald,
  },
  savingsAmount: {
    fontFamily: fonts.displayExtraBold,
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -0.6,
    color: colors.emerald,
    ...tabularStyle,
  },
  savingsSub: {
    ...typography.bodyMd,
    color: colors.slate,
    lineHeight: 20,
  },
  menuCard: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outline,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  menuDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.outline,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  menuText: {
    flex: 1,
    gap: 1,
  },
  menuTitle: {
    ...typography.titleSm,
    color: colors.ink,
  },
  menuSub: {
    ...typography.bodySm,
    color: colors.slate,
  },
  signOutBtn: {
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radii.md,
    paddingVertical: 15,
    alignItems: 'center',
  },
  signOutText: {
    ...typography.labelLg,
    color: colors.ink,
  },
});
