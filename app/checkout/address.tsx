import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { addressService } from '@/services';
import { useLocationStore, useUiStore } from '@/store';
import { colors, fonts, radii, spacing, typography } from '@/theme/tokens';

/**
 * Screen 31: Full Delivery Address Sheet — collected ONLY inside Checkout before payment.
 */
export default function DeliveryAddressScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const selectedPin = useLocationStore((s) => s.selectedPin);
  const addAddress = useLocationStore((s) => s.addAddress);
  const showToast = useUiStore((s) => s.showToast);

  const [flatNo, setFlatNo] = useState('Flat 302, 3rd Floor');
  const [building, setBuilding] = useState('Palm Grove Residency');
  const [landmark, setLandmark] = useState('Near Metro Pillar 74');
  const [label, setLabel] = useState<'Home' | 'Work' | 'Other'>('Home');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!flatNo.trim() || !building.trim()) {
      showToast('Enter flat number and building name');
      return;
    }
    setSaving(true);
    const saved = await addressService.saveAddress({
      label,
      flatBuilding: `${flatNo.trim()}, ${building.trim()}`,
      landmark: landmark.trim(),
      areaName: selectedPin.areaName,
      city: selectedPin.city,
      instructions: '',
      leaveAtGate: false,
    });
    setSaving(false);
    addAddress(saved);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    router.push('/checkout/payment');
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { paddingTop: Math.max(insets.top, 8) }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconCircle}>
          <MaterialIcons name="arrow-back" size={20} color={colors.ink} />
        </Pressable>
        <Text style={styles.headerTitle}>Delivery Address</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {/* Dropped Pin Summary */}
        <View style={styles.pinSummary}>
          <View style={styles.pinLeft}>
            <MaterialIcons name="location-on" size={20} color={colors.primary} />
            <View style={styles.pinMeta}>
              <Text style={styles.pinArea} numberOfLines={1}>
                {selectedPin.areaName}
              </Text>
              <Text style={styles.pinCity}>{selectedPin.city} 560038</Text>
            </View>
          </View>
          <Pressable onPress={() => router.push('/onboarding/map')}>
            <Text style={styles.adjustLink}>Adjust pin</Text>
          </Pressable>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Flat / House No.</Text>
          <TextInput
            value={flatNo}
            onChangeText={setFlatNo}
            placeholder="Flat 302, 3rd Floor"
            placeholderTextColor={colors.muted}
            style={[styles.input, styles.inputActive]}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Building / Apartment Name</Text>
          <TextInput
            value={building}
            onChangeText={setBuilding}
            placeholder="Palm Grove Residency"
            placeholderTextColor={colors.muted}
            style={styles.input}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Landmark (Optional)</Text>
          <TextInput
            value={landmark}
            onChangeText={setLandmark}
            placeholder="Near Metro Pillar 74"
            placeholderTextColor={colors.muted}
            style={styles.input}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Save as</Text>
          <View style={styles.pillRow}>
            {(['Home', 'Work', 'Other'] as const).map((item) => {
              const active = label === item;
              return (
                <Pressable
                  key={item}
                  onPress={() => setLabel(item)}
                  style={[styles.savePill, active && styles.savePillActive]}
                >
                  <Text
                    style={[
                      styles.savePillText,
                      active && styles.savePillTextActive,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom, 14) },
        ]}
      >
        <Pressable
          onPress={handleSave}
          disabled={saving}
          style={styles.primaryBtn}
        >
          <Text style={styles.primaryBtnText}>
            {saving ? 'Saving...' : 'Save & Continue to Pay'}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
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
    ...typography.titleLg,
    color: colors.ink,
  },
  body: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 10,
    paddingBottom: 110,
    gap: 16,
  },
  pinSummary: {
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radii.lg,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  pinLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pinMeta: {
    flex: 1,
  },
  pinArea: {
    ...typography.titleSm,
    color: colors.ink,
  },
  pinCity: {
    ...typography.bodySm,
    color: colors.slate,
  },
  adjustLink: {
    fontFamily: fonts.bodyBold,
    fontSize: 12.5,
    color: colors.ink,
    textDecorationLine: 'underline',
  },
  field: {
    gap: 6,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.ink,
  },
  input: {
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    color: colors.ink,
  },
  inputActive: {
    borderColor: colors.ink,
  },
  pillRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  savePill: {
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  savePillActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  savePillText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.ink,
  },
  savePillTextActive: {
    color: colors.onInk,
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surfaceContainer,
    borderTopWidth: 1,
    borderTopColor: colors.outline,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 12,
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
