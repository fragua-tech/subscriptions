import React from 'react';
import { View } from 'react-native';

export function ColorDot({ color, size = 14, selected }: { color: string; size?: number; selected?: boolean }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        borderWidth: selected ? 3 : 0,
        borderColor: '#FFFFFF',
        shadowColor: color,
        shadowOpacity: selected ? 0.6 : 0,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 0 },
        elevation: selected ? 4 : 0,
      }}
    />
  );
}
