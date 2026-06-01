import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import MCI from '@expo/vector-icons/MaterialCommunityIcons';
import { PALETTE, useAppTheme } from '@/ui/theme';
import { withAlpha } from '@/ui/tokens';

interface Props {
  value: string;
  onChange: (color: string) => void;
}

export function ColorPicker({ value, onChange }: Props) {
  const t = useAppTheme();
  return (
    <View style={styles.row}>
      {PALETTE.map((c) => {
        const selected = c.toLowerCase() === value.toLowerCase();
        return (
          <Pressable key={c} onPress={() => onChange(c)} style={styles.cell}>
            <View
              style={[
                styles.dot,
                { backgroundColor: c },
                selected && { borderColor: withAlpha(c, 0.35) },
              ]}
            >
              {selected ? <MCI name="check-bold" size={18} color="#FFFFFF" /> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  cell: { padding: 0 },
  dot: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: 'transparent' },
});
