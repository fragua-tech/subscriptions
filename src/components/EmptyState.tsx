import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

interface Props {
  title: string;
  hint?: string;
  cta?: React.ReactNode;
}

export function EmptyState({ title, hint, cta }: Props) {
  const t = useTheme();
  return (
    <View style={styles.box}>
      <Text variant="titleLarge" style={{ color: t.colors.onSurface, textAlign: 'center' }}>
        {title}
      </Text>
      {hint ? (
        <Text variant="bodyLarge" style={{ color: t.colors.onSurfaceVariant, textAlign: 'center', marginTop: 6 }}>
          {hint}
        </Text>
      ) : null}
      {cta ? <View style={{ marginTop: 16 }}>{cta}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { padding: 32, alignItems: 'center', justifyContent: 'center' },
});
