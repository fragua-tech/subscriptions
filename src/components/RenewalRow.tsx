import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import MCI from '@expo/vector-icons/MaterialCommunityIcons';
import { format } from 'date-fns';
import type { UpcomingRenewal } from '@/services/calculations';
import { fmtMoney } from '@/utils/currency';
import { useSettingsStore } from '@/stores/settingsStore';
import { useAppTheme, fontFamily } from '@/ui/theme';
import { Pill } from '@/ui/primitives';
import { withAlpha, tone, space } from '@/ui/tokens';
import { iconForCategory } from '@/ui/icons';

interface Props {
  item: UpcomingRenewal;
  last?: boolean;
}

export function RenewalRow({ item, last }: Props) {
  const t = useAppTheme();
  const currency = useSettingsStore((s) => s.currency);
  const kind = item.daysLeft <= 1 ? 'error' : item.daysLeft <= 7 ? 'warning' : 'info';
  const { bg, fg } = tone(t.colors, kind);
  const label = item.daysLeft === 0 ? 'hoy' : item.daysLeft === 1 ? 'mañana' : `${item.daysLeft}d`;

  return (
    <View style={[styles.row, !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: t.colors.hairline }]}>
      <View style={[styles.badge, { backgroundColor: withAlpha(item.sub.color, t.dark ? 0.22 : 0.14) }]}>
        <MCI name={iconForCategory(item.sub.category) as any} size={20} color={item.sub.color} />
      </View>
      <View style={{ flex: 1, marginLeft: space.md }}>
        <Text numberOfLines={1} style={{ color: t.colors.text, fontFamily: fontFamily.bold, fontSize: 16 }}>
          {item.sub.name}
        </Text>
        <Text style={{ color: t.colors.textMuted, fontFamily: fontFamily.medium, fontSize: 13, marginTop: 1 }}>
          {format(item.date, 'd MMM')} · {fmtMoney(item.sub.price, currency)}
        </Text>
      </View>
      <Pill label={label} bg={bg} fg={fg} icon={item.daysLeft <= 1 ? 'alert-circle' : 'calendar-blank'} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  badge: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
});
