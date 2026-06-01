import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import MCI from '@expo/vector-icons/MaterialCommunityIcons';
import type { Subscription } from '@/domain/types';
import { fmtMoney } from '@/utils/currency';
import { monthlyCost } from '@/services/calculations';
import { useSettingsStore } from '@/stores/settingsStore';
import { useAppTheme, fontFamily } from '@/ui/theme';
import { SoftCard, Pill } from '@/ui/primitives';
import { withAlpha, space } from '@/ui/tokens';
import { iconForCategory } from '@/ui/icons';

interface Props {
  sub: Subscription;
  onPress?: () => void;
  trailing?: React.ReactNode;
}

const CYCLE_LABEL: Record<Subscription['billingCycle'], string> = {
  monthly: '/mes',
  quarterly: '/trim',
  semiannual: '/sem',
  annual: '/año',
  custom: '',
};

export function SubscriptionCard({ sub, onPress, trailing }: Props) {
  const t = useAppTheme();
  const currency = useSettingsStore((s) => s.currency);
  const eqMonthly = monthlyCost(sub);
  return (
    <SoftCard onPress={onPress} elevation={1} style={{ marginBottom: space.md, opacity: sub.active ? 1 : 0.6 }}>
      <View style={styles.row}>
        <View style={[styles.badge, { backgroundColor: withAlpha(sub.color, t.dark ? 0.22 : 0.14) }]}>
          <MCI name={iconForCategory(sub.category) as any} size={24} color={sub.color} />
        </View>
        <View style={styles.body}>
          <View style={styles.headerRow}>
            <Text numberOfLines={1} style={{ flex: 1, color: t.colors.text, fontFamily: fontFamily.bold, fontSize: 17 }}>
              {sub.name}
            </Text>
            {!sub.active ? <Pill label="pausada" bg={t.colors.surfaceVariant} fg={t.colors.textMuted} /> : null}
          </View>
          <Text style={{ color: t.colors.textMuted, fontFamily: fontFamily.medium, fontSize: 14, marginTop: 2 }}>
            <Text style={{ color: t.colors.text, fontFamily: fontFamily.bold }}>{fmtMoney(sub.price, currency)}</Text>
            {` ${CYCLE_LABEL[sub.billingCycle]}`}
            {sub.billingCycle !== 'monthly' && sub.billingCycle !== 'custom' ? ` · ≈ ${fmtMoney(eqMonthly, currency)}/mes` : ''}
          </Text>
          {sub.category ? (
            <View style={{ flexDirection: 'row', marginTop: 8 }}>
              <Pill label={sub.category} bg={t.colors.surfaceVariant} fg={t.colors.textMuted} />
            </View>
          ) : null}
        </View>
        {trailing ?? <MCI name="chevron-right" size={22} color={t.colors.textFaint} style={{ alignSelf: 'center' }} />}
      </View>
    </SoftCard>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  badge: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
