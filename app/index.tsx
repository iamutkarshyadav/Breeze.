import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { WindCanvas } from '@/components/WindCanvas';
import { useLocationStore } from '@/store';
import { colors, fonts, motion, spacing, typography } from '@/theme/tokens';

export default function SplashScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const hasCompletedPinDrop = useLocationStore((s) => s.hasCompletedPinDrop);

  const wordScale = useSharedValue(0.94);
  const wordOpacity = useSharedValue(0);
  const ruleScaleX = useSharedValue(0);
  const subOpacity = useSharedValue(0);

  const navigateNext = () => {
    if (hasCompletedPinDrop) {
      router.replace('/(tabs)/home');
    } else {
      router.replace('/onboarding/map');
    }
  };

  useEffect(() => {
    wordOpacity.value = withTiming(1, { duration: 480 });
    wordScale.value = withSpring(1, motion.springGentle);
    ruleScaleX.value = withDelay(220, withSpring(1, { damping: 20, stiffness: 160 }));
    subOpacity.value = withDelay(380, withTiming(1, { duration: 500 }));

    const timer = setTimeout(() => {
      navigateNext();
    }, 2400);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const wordStyle = useAnimatedStyle(() => ({
    opacity: wordOpacity.value,
    transform: [{ scale: wordScale.value }],
  }));

  const ruleStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: ruleScaleX.value }],
    opacity: ruleScaleX.value,
  }));

  const subStyle = useAnimatedStyle(() => ({
    opacity: subOpacity.value,
  }));

  return (
    <Pressable style={styles.container} onPress={navigateNext}>
      <WindCanvas intensity="normal" />

      <View style={[styles.safeInner, { paddingTop: insets.top + 32, paddingBottom: Math.max(insets.bottom, 16) + 32 }]}>
        <View style={styles.topSpacer} />

        <Animated.View style={[styles.brandBlock, wordStyle]}>
          <Text style={styles.wordmark}>Breeze.</Text>
          <Animated.View style={ruleStyle}>
            <Svg width={112} height={6} viewBox="0 0 112 6" fill="none">
              <Path
                d="M2 3H110"
                stroke={colors.ink}
                strokeWidth={2.5}
                strokeLinecap="round"
              />
            </Svg>
          </Animated.View>
        </Animated.View>

        <Animated.View entering={FadeIn.delay(250)} style={[styles.footer, subStyle]}>
          <Text style={styles.tagline}>Pay for food. Not the app.</Text>
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  safeInner: {
    flex: 1,
    paddingHorizontal: spacing.pageMargin,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topSpacer: {
    height: 32,
  },
  brandBlock: {
    alignItems: 'center',
    gap: spacing.md,
  },
  wordmark: {
    ...typography.displayXl,
    color: colors.ink,
    includeFontPadding: false,
  },
  footer: {
    paddingBottom: spacing.lg,
    alignItems: 'center',
  },
  tagline: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.slate,
  },
});
