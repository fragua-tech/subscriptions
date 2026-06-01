import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import MCI from '@expo/vector-icons/MaterialCommunityIcons';
import { useAppTheme, fontFamily } from '@/ui/theme';
import { withAlpha, space } from '@/ui/tokens';

interface Props {
  title: string;
  hint?: string;
  icon?: string;
  cta?: React.ReactNode;
}

export function EmptyState({ title, hint, icon = 'sparkles', cta }: Props) {
  const t = useAppTheme();
  return (
    <View style={styles.box}>
      <View style={[styles.icon, { backgroundColor: withAlpha(t.colors.primary, t.dark ? 0.2 : 0.1) }]}>
        <MCI name={icon as any} size={34} color={t.colors.primary} />
      </View>
      <Text style={{ color: t.colors.text, fontFamily: fontFamily.bold, fontSize: 18, textAlign: 'center', marginTop: space.lg }}>
        {title}
      </Text>
      {hint ? (
        <Text style={{ color: t.colors.textMuted, fontFamily: fontFamily.regular, fontSize: 14, textAlign: 'center', marginTop: 6, lineHeight: 20, maxWidth: 280 }}>
          {hint}
        </Text>
      ) : null}
      {cta ? <View style={{ marginTop: space.xl }}>{cta}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { padding: space.xxxl, alignItems: 'center', justifyContent: 'center' },
  icon: { width: 72, height: 72, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
});
