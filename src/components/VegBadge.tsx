import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme/tokens';

interface VegBadgeProps {
  isVeg: boolean;
  size?: number;
}

export function VegBadge({ isVeg, size = 14 }: VegBadgeProps) {
  const color = isVeg ? colors.emerald : '#9A3412';
  const dotSize = Math.round(size * 0.48);

  return (
    <View
      accessibilityLabel={isVeg ? 'Vegetarian' : 'Non-vegetarian'}
      style={[
        styles.outer,
        {
          width: size,
          height: size,
          borderColor: color,
          borderRadius: 3,
        },
      ]}
    >
      <View
        style={{
          width: dotSize,
          height: dotSize,
          borderRadius: dotSize / 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceContainer,
  },
});
