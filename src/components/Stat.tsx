import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

interface Props {
  label: string;
  value: string;
  hint?: string;
}

export function Stat({ label, value, hint }: Props) {
  const t = useTheme();
  return (
    <View style={[styles.box, { backgroundColor: t.colors.surfaceVariant, borderRadius: 16 }]}>
      <Text variant="labelLarge" style={{ color: t.colors.onSurfaceVariant }}>{label}</Text>
      <Text variant="headlineMedium" style={{ color: t.colors.onSurface, marginTop: 2 }}>{value}</Text>
      {hint ? <Text variant="bodyLarge" style={{ color: t.colors.onSurfaceVariant, marginTop: 2 }}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { padding: 16, flex: 1, minWidth: 140 },
});
