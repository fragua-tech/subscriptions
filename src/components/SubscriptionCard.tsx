import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Text, useTheme, Badge } from 'react-native-paper';
import type { Subscription } from '@/domain/types';
import { fmtMoney } from '@/utils/currency';
import { monthlyCost } from '@/services/calculations';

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
  const t = useTheme();
  const eqMonthly = monthlyCost(sub);
  return (
    <Pressable onPress={onPress} android_ripple={{ color: t.colors.surfaceVariant }}>
      <View style={[styles.card, { backgroundColor: t.colors.surface, borderColor: t.colors.outline }]}>
        <View style={[styles.colorBar, { backgroundColor: sub.color }]} />
        <View style={styles.body}>
          <View style={styles.headerRow}>
            <Text variant="titleLarge" style={{ color: t.colors.onSurface }} numberOfLines={1}>
              {sub.name}
            </Text>
            {!sub.active ? <Badge style={{ backgroundColor: t.colors.surfaceVariant }}>pausada</Badge> : null}
          </View>
          <Text variant="bodyLarge" style={{ color: t.colors.onSurfaceVariant }}>
            {fmtMoney(sub.price, sub.currency)} {CYCLE_LABEL[sub.billingCycle]}
            {sub.billingCycle !== 'monthly' ? ` · ≈ ${fmtMoney(eqMonthly, sub.currency)}/mes` : ''}
          </Text>
          {sub.category ? (
            <Text variant="labelLarge" style={{ color: t.colors.onSurfaceVariant, marginTop: 2 }}>
              {sub.category}
            </Text>
          ) : null}
        </View>
        {trailing}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    marginVertical: 6,
    minHeight: 76,
  },
  colorBar: { width: 6 },
  body: { flex: 1, padding: 12, gap: 2 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
});
