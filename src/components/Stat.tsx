import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import MCI from '@expo/vector-icons/MaterialCommunityIcons';
import { useAppTheme, fontFamily } from '@/ui/theme';
import { SoftCard } from '@/ui/primitives';
import { space } from '@/ui/tokens';

interface Props {
  label: string;
  value: string;
  hint?: string;
  icon?: string;
  iconBg?: string;
  iconColor?: string;
}

export function Stat({ label, value, hint, icon, iconBg, iconColor }: Props) {
  const t = useAppTheme();
  return (
    <SoftCard elevation={1} style={styles.box}>
      {icon ? (
        <View style={[styles.icon, { backgroundColor: iconBg ?? t.colors.surfaceVariant }]}>
          <MCI name={icon as any} size={18} color={iconColor ?? t.colors.primary} />
        </View>
      ) : null}
      <Text style={{ color: t.colors.textMuted, fontFamily: fontFamily.semibold, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: t.colors.text, fontFamily: fontFamily.extrabold, fontSize: 26, marginTop: 2 }} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      {hint ? (
        <Text style={{ color: t.colors.textMuted, fontFamily: fontFamily.medium, fontSize: 13, marginTop: 1 }} numberOfLines={1}>
          {hint}
        </Text>
      ) : null}
    </SoftCard>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, minWidth: 140 },
  icon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginBottom: space.sm },
});
