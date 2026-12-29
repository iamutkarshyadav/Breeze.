import React, { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { colors } from '@/theme/tokens';

interface WindCanvasProps {
  backgroundColor?: string;
  inkColor?: string;
  accentColor?: string;
  intensity?: 'subtle' | 'normal';
}

interface RibbonConfig {
  id: string;
  topPct: number;
  width: number;
  height: number;
  duration: number;
  delay: number;
  opacity: number;
  path: string;
  strokeWidth: number;
  useAccent?: boolean;
}

interface LeafConfig {
  id: string;
  topPct: number;
  size: number;
  duration: number;
  delay: number;
  driftY: number;
  baseRotate: number;
  opacity: number;
}

const RIBBONS: RibbonConfig[] = [
  {
    id: 'r1',
    topPct: 0.14,
    width: 340,
    height: 44,
    duration: 4600,
    delay: 0,
    opacity: 0.18,
    strokeWidth: 2,
    path: 'M 0 28 C 65 4, 150 42, 230 18 C 275 6, 308 16, 340 20',
  },
  {
    id: 'r2',
    topPct: 0.28,
    width: 390,
    height: 52,
    duration: 5400,
    delay: 800,
    opacity: 0.28,
    strokeWidth: 2.4,
    path: 'M 0 24 C 90 48, 175 2, 265 26 C 315 40, 355 22, 390 18',
  },
  {
    id: 'r3',
    topPct: 0.41,
    width: 290,
    height: 36,
    duration: 3900,
    delay: 1400,
    opacity: 0.22,
    strokeWidth: 1.6,
    path: 'M 0 20 C 70 2, 130 34, 210 14 C 245 6, 270 14, 290 16',
    useAccent: true,
  },
  {
    id: 'r4',
    topPct: 0.62,
    width: 360,
    height: 48,
    duration: 5000,
    delay: 400,
    opacity: 0.3,
    strokeWidth: 2.2,
    path: 'M 0 18 C 80 42, 165 4, 255 28 C 305 40, 338 22, 360 20',
  },
  {
    id: 'r5',
    topPct: 0.74,
    width: 280,
    height: 36,
    duration: 4300,
    delay: 1900,
    opacity: 0.14,
    strokeWidth: 1.5,
    path: 'M 0 22 C 62 4, 135 34, 215 16 C 246 8, 264 16, 280 18',
  },
  {
    id: 'r6',
    topPct: 0.85,
    width: 320,
    height: 40,
    duration: 5800,
    delay: 1100,
    opacity: 0.16,
    strokeWidth: 1.8,
    path: 'M 0 20 C 78 38, 152 2, 238 22 C 276 30, 302 18, 320 14',
  },
];

const LEAVES: LeafConfig[] = [
  { id: 'l1', topPct: 0.21, size: 16, duration: 5600, delay: 200, driftY: 22, baseRotate: -18, opacity: 0.32 },
  { id: 'l2', topPct: 0.36, size: 13, duration: 4900, delay: 1600, driftY: -18, baseRotate: 12, opacity: 0.24 },
  { id: 'l3', topPct: 0.56, size: 18, duration: 6200, delay: 900, driftY: 26, baseRotate: -8, opacity: 0.28 },
  { id: 'l4', topPct: 0.69, size: 12, duration: 4500, delay: 2400, driftY: -14, baseRotate: 22, opacity: 0.2 },
  { id: 'l5', topPct: 0.81, size: 15, duration: 5800, delay: 1300, driftY: 16, baseRotate: -24, opacity: 0.22 },
];

function WindRibbon({
  config,
  screenWidth,
  screenHeight,
  strokeColor,
  opacityScale,
}: {
  config: RibbonConfig;
  screenWidth: number;
  screenHeight: number;
  strokeColor: string;
  opacityScale: number;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      config.delay,
      withRepeat(
        withTiming(1, {
          duration: config.duration,
          easing: Easing.inOut(Easing.sin),
        }),
        -1,
        false
      )
    );
  }, [config.delay, config.duration, progress]);

  const animatedStyle = useAnimatedStyle(() => {
    const translateX = interpolate(
      progress.value,
      [0, 1],
      [-config.width * 1.05, screenWidth + config.width * 0.2]
    );
    const translateY = interpolate(progress.value, [0, 0.5, 1], [6, -6, 4]);
    const opacity =
      interpolate(progress.value, [0, 0.16, 0.8, 1], [0, 1, 1, 0]) *
      config.opacity *
      opacityScale;

    return {
      opacity,
      transform: [{ translateX }, { translateY }],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.ribbonWrap,
        {
          top: screenHeight * config.topPct,
          width: config.width,
          height: config.height,
        },
        animatedStyle,
      ]}
    >
      <Svg
        width={config.width}
        height={config.height}
        viewBox={`0 0 ${config.width} ${config.height}`}
        fill="none"
      >
        {/* Main tapering wind stroke */}
        <Path
          d={config.path}
          stroke={strokeColor}
          strokeWidth={config.strokeWidth}
          strokeLinecap="round"
        />
        {/* Delicate echo stroke slightly offset for layered atmospheric depth */}
        <Path
          d={config.path}
          stroke={strokeColor}
          strokeWidth={Math.max(0.9, config.strokeWidth * 0.45)}
          strokeLinecap="round"
          opacity={0.45}
          transform="translate(18, 7) scale(0.84, 0.86)"
        />
      </Svg>
    </Animated.View>
  );
}

function DriftingLeaf({
  config,
  screenWidth,
  screenHeight,
  leafColor,
  opacityScale,
}: {
  config: LeafConfig;
  screenWidth: number;
  screenHeight: number;
  leafColor: string;
  opacityScale: number;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      config.delay,
      withRepeat(
        withTiming(1, {
          duration: config.duration,
          easing: Easing.linear,
        }),
        -1,
        false
      )
    );
  }, [config.delay, config.duration, progress]);

  const animatedStyle = useAnimatedStyle(() => {
    const translateX = interpolate(
      progress.value,
      [0, 1],
      [-40, screenWidth + 40]
    );
    const translateY = interpolate(
      progress.value,
      [0, 0.25, 0.5, 0.75, 1],
      [0, config.driftY * 0.5, -config.driftY * 0.35, config.driftY * 0.65, -config.driftY * 0.2]
    );
    const rotate = interpolate(
      progress.value,
      [0, 0.5, 1],
      [config.baseRotate, config.baseRotate + 36, config.baseRotate + 14]
    );
    const opacity =
      interpolate(progress.value, [0, 0.14, 0.82, 1], [0, 1, 1, 0]) *
      config.opacity *
      opacityScale;

    return {
      opacity,
      transform: [{ translateX }, { translateY }, { rotate: `${rotate}deg` }],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.leafWrap,
        { top: screenHeight * config.topPct },
        animatedStyle,
      ]}
    >
      <Svg width={config.size} height={config.size} viewBox="0 0 24 24" fill="none">
        <Path
          d="M3 16.5C5.5 8 13.5 3.5 21 5C19 12.5 13.5 19.5 3 16.5Z"
          fill={leafColor}
        />
        <Path
          d="M3.5 16.2C8.5 13 14 9.5 20.5 5.5"
          stroke={colors.surface}
          strokeWidth={1}
          strokeLinecap="round"
          opacity={0.45}
        />
      </Svg>
    </Animated.View>
  );
}

export function WindCanvas({
  backgroundColor = colors.surface,
  inkColor = colors.ink,
  accentColor = colors.emerald,
  intensity = 'normal',
}: WindCanvasProps) {
  const { width, height } = useWindowDimensions();
  const opacityScale = intensity === 'subtle' ? 0.65 : 1;

  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { backgroundColor, overflow: 'hidden' }]}
    >
      {RIBBONS.map((ribbon) => (
        <WindRibbon
          key={ribbon.id}
          config={ribbon}
          screenWidth={width}
          screenHeight={height}
          strokeColor={ribbon.useAccent ? accentColor : inkColor}
          opacityScale={opacityScale}
        />
      ))}
      {LEAVES.map((leaf) => (
        <DriftingLeaf
          key={leaf.id}
          config={leaf}
          screenWidth={width}
          screenHeight={height}
          leafColor={inkColor}
          opacityScale={opacityScale}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  ribbonWrap: {
    position: 'absolute',
    left: 0,
  },
  leafWrap: {
    position: 'absolute',
    left: 0,
  },
});
