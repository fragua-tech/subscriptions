import React, { useMemo, useState } from 'react';
import { ScrollView, View, StyleSheet, Dimensions } from 'react-native';
import { SegmentedButtons, Text, useTheme } from 'react-native-paper';
import { BarChart } from 'react-native-gifted-charts';
import { useSubscriptionsStore } from '@/stores/subscriptionsStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { monthlySeries, projection, rankedByMonthly } from '@/services/projection';
import { Stat } from '@/components/Stat';
import { EmptyState } from '@/components/EmptyState';
import { fmtMoney } from '@/utils/currency';
import { ColorDot } from '@/components/ColorDot';

type Horizon = '3' | '6' | '12';

export default function InsightsScreen() {
  const t = useTheme();
  const subs = useSubscriptionsStore((s) => s.items);
  const currency = useSettingsStore((s) => s.currency);
  const [horizon, setHorizon] = useState<Horizon>('6');

  const series = useMemo(() => monthlySeries(subs, 11, 0), [subs]);
  const proj = useMemo(() => projection(subs, Number(horizon)), [subs, horizon]);
  const ranking = useMemo(() => rankedByMonthly(subs).slice(0, 5), [subs]);

  const chartData = series.map((p, i) => ({
    value: Math.round(p.amount * 100) / 100,
    label: i % 2 === 0 ? p.label : '',
    frontColor: t.colors.primary,
  }));
  const maxVal = Math.max(1, ...series.map((p) => p.amount));

  const width = Dimensions.get('window').width - 32;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.colors.background }} contentContainerStyle={styles.scroll}>
      <Text variant="titleLarge" style={{ color: t.colors.onSurface }}>Gasto últimos 12 meses</Text>
      {subs.length === 0 ? (
        <EmptyState title="Sin datos" hint="Añade suscripciones para ver tu evolución de gasto." />
      ) : (
        <View style={{ marginTop: 8 }}>
          <BarChart
            data={chartData}
            barWidth={Math.max(12, Math.floor(width / 18))}
            spacing={6}
            initialSpacing={8}
            noOfSections={4}
            maxValue={Math.ceil(maxVal * 1.2)}
            yAxisThickness={0}
            xAxisThickness={0}
            yAxisTextStyle={{ color: t.colors.onSurfaceVariant, fontSize: 10 }}
            xAxisLabelTextStyle={{ color: t.colors.onSurfaceVariant, fontSize: 10 }}
            isAnimated
          />
        </View>
      )}

      <Text variant="titleLarge" style={[styles.heading, { color: t.colors.onSurface }]}>Proyección</Text>
      <SegmentedButtons
        value={horizon}
        onValueChange={(v) => setHorizon(v as Horizon)}
        buttons={[
          { value: '3', label: '3 meses' },
          { value: '6', label: '6 meses' },
          { value: '12', label: '12 meses' },
        ]}
      />
      <View style={{ marginTop: 12 }}>
        <Stat
          label={`Gasto estimado a ${horizon} meses`}
          value={fmtMoney(proj, currency)}
          hint="manteniendo tu set activo actual"
        />
      </View>

      <Text variant="titleLarge" style={[styles.heading, { color: t.colors.onSurface }]}>Top 5 mayor gasto mensual</Text>
      {ranking.length === 0 ? (
        <EmptyState title="Sin suscripciones activas" />
      ) : (
        ranking.map((r) => (
          <View key={r.sub.id} style={[styles.rankRow, { borderColor: t.colors.outline }]}>
            <ColorDot color={r.sub.color} size={12} />
            <Text variant="bodyLarge" style={{ flex: 1, marginLeft: 10, color: t.colors.onSurface }}>{r.sub.name}</Text>
            <Text variant="titleLarge" style={{ color: t.colors.onSurface, fontSize: 16 }}>
              {fmtMoney(r.monthly, r.sub.currency)}/mes
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, gap: 8, paddingBottom: 32 },
  heading: { marginTop: 16 },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
