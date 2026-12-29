import React from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors, fonts, radii } from '@/theme/tokens';

interface StickerBadgeProps {
  label: string;
  variant?: 'saffron' | 'ink' | 'emerald';
  tiltDeg?: number;
  style?: ViewStyle;
}

export function StickerBadge({
  label,
  variant = 'saffron',
  tiltDeg = -4,
  style,
}: StickerBadgeProps) {
  const bg =
    variant === 'saffron'
      ? colors.saffron
      : variant === 'emerald'
      ? colors.emerald
      : colors.ink;
  const fg =
    variant === 'saffron'
      ? colors.onSaffron
      : colors.onInk;

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: bg,
          transform: [{ rotate: `${tiltDeg}deg` }],
        },
        style,
      ]}
    >
      <Text style={[styles.text, { color: fg }]}>{label.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.sm,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: 'rgba(17,17,17,0.12)',
  },
  text: {
    fontFamily: fonts.displayExtraBold,
    fontSize: 10,
    lineHeight: 12,
    letterSpacing: 0.4,
  },
});
