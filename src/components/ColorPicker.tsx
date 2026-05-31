import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { useTheme } from 'react-native-paper';
import { PALETTE } from '@/ui/theme';

interface Props {
  value: string;
  onChange: (color: string) => void;
}

export function ColorPicker({ value, onChange }: Props) {
  const t = useTheme();
  return (
    <View style={styles.row}>
      {PALETTE.map((c) => {
        const selected = c.toLowerCase() === value.toLowerCase();
        return (
          <Pressable key={c} onPress={() => onChange(c)} style={styles.cell}>
            <View
              style={[
                styles.dot,
                { backgroundColor: c, borderColor: selected ? t.colors.onSurface : 'transparent' },
              ]}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cell: { padding: 2 },
  dot: { width: 32, height: 32, borderRadius: 16, borderWidth: 3 },
});
