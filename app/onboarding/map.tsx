import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import { MaterialIcons } from '@expo/vector-icons';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IMAGES } from '@/assets';
import { MOCK_LOCATIONS } from '@/data/mockData';
import { locationService } from '@/services';
import { useLocationStore, useUiStore } from '@/store';
import { colors, fonts, motion, radii, spacing, typography } from '@/theme/tokens';

export default function MapPinDropScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const selectedPin = useLocationStore((s) => s.selectedPin);
  const setPin = useLocationStore((s) => s.setPin);
  const confirmPinDrop = useLocationStore((s) => s.confirmPinDrop);
  const addWaitlistContact = useLocationStore((s) => s.addWaitlistContact);
  const showToast = useUiStore((s) => s.showToast);

  const [locating, setLocating] = useState(false);
  const [waitlistContact, setWaitlistContact] = useState('');
  const [waitlistSubmitted, setWaitlistSubmitted] = useState(false);
  const [submittingWaitlist, setSubmittingWaitlist] = useState(false);

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedX = useSharedValue(0);
  const savedY = useSharedValue(0);
  const pinLift = useSharedValue(0);

  const handleZoneShift = (dist: number) => {
    // Dragging far away from center demonstrates the unserviceable zone smoothly
    if (dist > 110 && selectedPin.serviceable) {
      setPin(MOCK_LOCATIONS[6]);
      setWaitlistSubmitted(false);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    } else if (dist <= 90 && !selectedPin.serviceable) {
      setPin(MOCK_LOCATIONS[0]);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
  };

  const panGesture = Gesture.Pan()
    .onStart(() => {
      pinLift.value = withSpring(-10, motion.springSnappy);
    })
    .onUpdate((e) => {
      const nextX = Math.max(-140, Math.min(140, savedX.value + e.translationX));
      const nextY = Math.max(-140, Math.min(140, savedY.value + e.translationY));
      translateX.value = nextX;
      translateY.value = nextY;
    })
    .onEnd(() => {
      savedX.value = translateX.value;
      savedY.value = translateY.value;
      pinLift.value = withSpring(0, motion.springSnappy);
      const dist = Math.hypot(translateX.value, translateY.value);
      runOnJS(handleZoneShift)(dist);
    });

  const mapAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: 1.38 },
    ],
  }));

  const pinAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: pinLift.value }],
  }));

  const handleLocateMe = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        const resolved = await locationService.checkServiceability(
          pos.coords.latitude,
          pos.coords.longitude
        );
        setPin(resolved);
      } else {
        setPin(MOCK_LOCATIONS[0]);
        showToast('Centered on Indiranagar hub');
      }
      translateX.value = withSpring(0, motion.springGentle);
      translateY.value = withSpring(0, motion.springGentle);
      savedX.value = 0;
      savedY.value = 0;
    } catch {
      setPin(MOCK_LOCATIONS[0]);
      showToast('Centered on Indiranagar hub');
    } finally {
      setLocating(false);
    }
  };

  const handleDropHere = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    confirmPinDrop(selectedPin);
    router.replace('/(tabs)/home');
  };

  const handleSnapBackServiceable = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setPin(MOCK_LOCATIONS[0]);
    setWaitlistSubmitted(false);
    translateX.value = withSpring(0, motion.springGentle);
    translateY.value = withSpring(0, motion.springGentle);
    savedX.value = 0;
    savedY.value = 0;
  };

  const handleWaitlistSubmit = async () => {
    const trimmed = waitlistContact.trim();
    if (!trimmed) {
      showToast('Enter a phone number or email');
      return;
    }
    setSubmittingWaitlist(true);
    const res = await locationService.submitWaitlist(
      trimmed,
      selectedPin.areaName,
      selectedPin.coordinates
    );
    setSubmittingWaitlist(false);
    if (res.success) {
      addWaitlistContact(trimmed);
      setWaitlistSubmitted(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else {
      showToast(res.error ?? 'Could not save right now');
    }
  };

  const isServiceable = selectedPin.serviceable;

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Interactive Full-Bleed Map */}
      <GestureDetector gesture={panGesture}>
        <View style={StyleSheet.absoluteFill}>
          <Animated.View style={[StyleSheet.absoluteFill, mapAnimatedStyle]}>
            <Image
              source={IMAGES.map_indiranagar}
              style={[
                StyleSheet.absoluteFill,
                !isServiceable && styles.unserviceableMapOpacity,
              ]}
              contentFit="cover"
            />
          </Animated.View>
        </View>
      </GestureDetector>

      {/* Top Floating Search Bar + Locate Me */}
      <View
        style={[
          styles.topHeader,
          { paddingTop: Math.max(insets.top, 12) + 8 },
        ]}
      >
        <Pressable
          onPress={() => router.push('/onboarding/search')}
          style={styles.searchPill}
        >
          <MaterialIcons name="search" size={19} color={colors.muted} />
          <Text style={styles.searchPlaceholder} numberOfLines={1}>
            Search street, area, or landmark
          </Text>
        </Pressable>

        <Pressable
          onPress={handleLocateMe}
          accessibilityLabel="Locate me"
          style={styles.locateButton}
        >
          {locating ? (
            <ActivityIndicator size="small" color={colors.ink} />
          ) : (
            <MaterialIcons name="my-location" size={20} color={colors.ink} />
          )}
        </Pressable>
      </View>

      {/* Center Fixed Drop-Pin */}
      <View pointerEvents="none" style={styles.centerPinOverlay}>
        <Animated.View style={[styles.pinCluster, pinAnimatedStyle]}>
          <View style={styles.pinTooltip}>
            <Text style={styles.pinTooltipText}>
              {isServiceable ? 'Delivering here' : 'Outside zone'}
            </Text>
          </View>
          <View
            style={[
              styles.pinCircle,
              isServiceable ? styles.pinCircleActive : styles.pinCircleOutside,
            ]}
          >
            <MaterialIcons
              name={isServiceable ? 'location-on' : 'location-off'}
              size={22}
              color={colors.ink}
            />
          </View>
          <View style={styles.pinStem} />
        </Animated.View>
      </View>

      {/* Bottom Docked Sheet (Screen 02 vs Screen 04) */}
      <Animated.View
        key={isServiceable ? 'serviceable' : 'unserviceable'}
        entering={FadeInUp.duration(220)}
        style={[
          styles.bottomSheet,
          { paddingBottom: Math.max(insets.bottom, 16) + 8 },
        ]}
      >
        {isServiceable ? (
          <>
            <View style={styles.sheetTopRow}>
              <View style={styles.sheetMeta}>
                <Text style={styles.serviceableLabel}>Serviceable zone</Text>
                <Text style={styles.areaTitle} numberOfLines={1}>
                  {selectedPin.areaName}
                </Text>
                <Text style={styles.areaSub} numberOfLines={1}>
                  {selectedPin.subLabel}
                </Text>
              </View>
              <Pressable
                onPress={() => router.push('/onboarding/search')}
                hitSlop={10}
                style={styles.changeBtn}
              >
                <Text style={styles.changeText}>Change</Text>
              </Pressable>
            </View>

            <Pressable
              onPress={handleDropHere}
              style={({ pressed }) => [
                styles.primaryCta,
                pressed && styles.ctaPressed,
              ]}
            >
              <Text style={styles.primaryCtaText}>Drop Here</Text>
            </Pressable>
          </>
        ) : (
          <>
            <View>
              <Text style={styles.unserviceableTitle}>
                Not in this neighborhood yet.
              </Text>
              <Text style={styles.unserviceableBody}>
                Drop your number or email and we will ping you the day we open here.
              </Text>
            </View>

            {waitlistSubmitted ? (
              <View style={styles.waitlistDoneBox}>
                <Text style={styles.waitlistDoneText}>
                  Saved. We will ping you when we open in {selectedPin.areaName}.
                </Text>
              </View>
            ) : (
              <TextInput
                value={waitlistContact}
                onChangeText={setWaitlistContact}
                placeholder="Phone number or email"
                placeholderTextColor={colors.muted}
                autoCapitalize="none"
                keyboardType="email-address"
                style={styles.waitlistInput}
              />
            )}

            <Pressable
              onPress={waitlistSubmitted ? handleSnapBackServiceable : handleWaitlistSubmit}
              disabled={submittingWaitlist}
              style={({ pressed }) => [
                styles.inkCta,
                pressed && styles.ctaPressed,
              ]}
            >
              {submittingWaitlist ? (
                <ActivityIndicator size="small" color={colors.onInk} />
              ) : (
                <Text style={styles.inkCtaText}>
                  {waitlistSubmitted ? 'Back to Indiranagar' : 'Ping me when you land'}
                </Text>
              )}
            </Pressable>

            {!waitlistSubmitted && (
              <Pressable
                onPress={handleSnapBackServiceable}
                style={styles.tryLinkBtn}
              >
                <Text style={styles.tryLinkText}>Move pin back to Indiranagar</Text>
              </Pressable>
            )}
          </>
        )}
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface,
    justifyContent: 'space-between',
  },
  unserviceableMapOpacity: {
    opacity: 0.78,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.pageMargin,
    zIndex: 10,
  },
  searchPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radii.full,
    paddingHorizontal: 16,
    height: 48,
  },
  searchPlaceholder: {
    ...typography.bodyMd,
    color: colors.muted,
    flex: 1,
  },
  locateButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerPinOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 60,
  },
  pinCluster: {
    alignItems: 'center',
  },
  pinTooltip: {
    backgroundColor: colors.ink,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radii.sm,
    marginBottom: 8,
  },
  pinTooltipText: {
    ...typography.labelSm,
    color: colors.onInk,
  },
  pinCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinCircleActive: {
    backgroundColor: colors.primary,
  },
  pinCircleOutside: {
    backgroundColor: colors.surfaceContainer,
  },
  pinStem: {
    width: 2,
    height: 12,
    backgroundColor: colors.ink,
  },
  bottomSheet: {
    backgroundColor: colors.surfaceContainer,
    borderTopWidth: 1,
    borderTopColor: colors.outline,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.lg,
    gap: spacing.md,
    zIndex: 10,
  },
  sheetTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  sheetMeta: {
    flex: 1,
    minWidth: 0,
  },
  serviceableLabel: {
    ...typography.labelSm,
    color: colors.emerald,
  },
  areaTitle: {
    ...typography.titleLg,
    color: colors.ink,
    marginTop: 4,
  },
  areaSub: {
    ...typography.bodySm,
    color: colors.slate,
    marginTop: 2,
  },
  changeBtn: {
    paddingTop: 4,
  },
  changeText: {
    ...typography.labelSm,
    color: colors.ink,
    textDecorationLine: 'underline',
  },
  primaryCta: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryCtaText: {
    ...typography.labelLg,
    color: colors.onPrimary,
  },
  ctaPressed: {
    transform: [{ scale: 0.985 }],
    opacity: 0.94,
  },
  unserviceableTitle: {
    ...typography.headlineMd,
    color: colors.ink,
  },
  unserviceableBody: {
    ...typography.bodyMd,
    color: colors.slate,
    marginTop: 4,
  },
  waitlistInput: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    color: colors.ink,
  },
  waitlistDoneBox: {
    backgroundColor: colors.emeraldTint,
    borderWidth: 1,
    borderColor: colors.emeraldBorder,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  waitlistDoneText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.emerald,
  },
  inkCta: {
    backgroundColor: colors.ink,
    borderRadius: radii.md,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inkCtaText: {
    ...typography.labelLg,
    color: colors.onInk,
  },
  tryLinkBtn: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  tryLinkText: {
    ...typography.labelSm,
    color: colors.slate,
    textDecorationLine: 'underline',
  },
});
