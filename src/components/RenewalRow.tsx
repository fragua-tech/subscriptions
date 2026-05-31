import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, useTheme, Badge } from 'react-native-paper';
import { format } from 'date-fns';
import type { UpcomingRenewal } from '@/services/calculations';
import { ColorDot } from './ColorDot';
import { fmtMoney } from '@/utils/currency';
import { daisyTokens } from '@/ui/theme';

interface Props {
  item: UpcomingRenewal;
}

export function RenewalRow({ item }: Props) {
  const t = useTheme();
  const isDark = (t.colors.background as string).toLowerCase() !== '#ffffff';
  const palette = isDark ? daisyTokens.dark : daisyTokens.light;
  let badgeColor: string;
  if (item.daysLeft <= 1) badgeColor = palette.error;
  else if (item.daysLeft <= 7) badgeColor = palette.warning;
  else badgeColor = palette.info;

  return (
    <View style={[styles.row, { borderColor: t.colors.outline }]}>
      <ColorDot color={item.sub.color} size={12} />
      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text variant="titleLarge" numberOfLines={1} style={{ color: t.colors.onSurface, fontSize: 16 }}>
          {item.sub.name}
        </Text>
        <Text variant="bodyLarge" style={{ color: t.colors.onSurfaceVariant }}>
          {format(item.date, 'd MMM yyyy')} · {fmtMoney(item.sub.price, item.sub.currency)}
        </Text>
      </View>
      <Badge style={{ backgroundColor: badgeColor, color: '#000' }}>
        {item.daysLeft === 0 ? 'hoy' : `${item.daysLeft}d`}
      </Badge>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
