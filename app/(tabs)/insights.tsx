import React, { useMemo, useState } from 'react';
import { ScrollView, View, StyleSheet, Dimensions } from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarChart } from 'react-native-gifted-charts';
import MCI from '@expo/vector-icons/MaterialCommunityIcons';
import { useSubscriptionsStore } from '@/stores/subscriptionsStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { monthlySeries, projection, rankedByMonthly } from '@/services/projection';
import { EmptyState } from '@/components/EmptyState';
import { fmtMoney } from '@/utils/currency';
import { useAppTheme, fontFamily } from '@/ui/theme';
import { SoftCard, SectionHeader, Segmented, IconBadge } from '@/ui/primitives';
import { space, withAlpha, radius } from '@/ui/tokens';
import { iconForCategory } from '@/ui/icons';

type Horizon = '3' | '6' | '12';

export default function InsightsScreen() {
  const t = useAppTheme();
  const insets = useSafeAreaInsets();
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
  const maxRank = Math.max(1, ...ranking.map((r) => r.monthly));
  const width = Dimensions.get('window').width - 32;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.colors.background }}
      contentContainerStyle={{ paddingHorizontal: space.lg, paddingTop: insets.top + space.md, paddingBottom: 130 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={{ color: t.colors.text, fontFamily: fontFamily.extrabold, fontSize: 28 }}>Análisis</Text>
      <Text style={{ color: t.colors.textMuted, fontFamily: fontFamily.medium, fontSize: 14, marginTop: 2, marginBottom: space.lg }}>
        Tu gasto en el tiempo
      </Text>

      {/* Gráfico */}
      <SectionHeader title="Gasto últimos 12 meses" />
      <SoftCard elevation={1} style={{ paddingVertical: space.lg }}>
        {subs.length === 0 ? (
          <EmptyState icon="chart-line-variant" title="Sin datos todavía" hint="Añade suscripciones para ver tu evolución de gasto." />
        ) : (
          <BarChart
            data={chartData}
            barWidth={Math.max(12, Math.floor(width / 20))}
            spacing={8}
            initialSpacing={10}
            noOfSections={4}
            maxValue={Math.ceil(maxVal * 1.2)}
            yAxisThickness={0}
            xAxisThickness={0}
            barBorderTopLeftRadius={6}
            barBorderTopRightRadius={6}
            frontColor={t.colors.primary}
            rulesColor={t.colors.hairline}
            rulesType="dashed"
            yAxisTextStyle={{ color: t.colors.textFaint, fontFamily: fontFamily.medium, fontSize: 10 }}
            xAxisLabelTextStyle={{ color: t.colors.textFaint, fontFamily: fontFamily.medium, fontSize: 10 }}
            isAnimated
          />
        )}
      </SoftCard>

      {/* Proyección */}
      <SectionHeader title="Proyección" style={{ marginTop: space.xxl }} />
      <Segmented
        value={horizon}
        onChange={setHorizon}
        options={[
          { value: '3', label: '3 meses' },
          { value: '6', label: '6 meses' },
          { value: '12', label: '12 meses' },
        ]}
      />
      <SoftCard elevation={1} style={{ marginTop: space.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <IconBadge icon="trending-up" color={t.colors.accent} bg={withAlpha(t.colors.accent, t.dark ? 0.18 : 0.12)} size={52} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: t.colors.textMuted, fontFamily: fontFamily.semibold, fontSize: 13 }}>
              Gasto estimado a {horizon} meses
            </Text>
            <Text style={{ color: t.colors.text, fontFamily: fontFamily.extrabold, fontSize: 30, marginTop: 1 }}>
              {fmtMoney(proj, currency)}
            </Text>
            <Text style={{ color: t.colors.textFaint, fontFamily: fontFamily.medium, fontSize: 12, marginTop: 1 }}>
              manteniendo tu set activo actual
            </Text>
          </View>
        </View>
      </SoftCard>

      {/* Ranking */}
      <SectionHeader title="Mayor gasto mensual" style={{ marginTop: space.xxl }} />
      {ranking.length === 0 ? (
        <SoftCard elevation={1}>
          <EmptyState icon="trophy-outline" title="Sin suscripciones activas" hint="Cuando tengas suscripciones activas verás aquí las que más pesan." />
        </SoftCard>
      ) : (
        <SoftCard elevation={1}>
          {ranking.map((r, i) => (
            <View key={r.sub.id} style={[styles.rankRow, i < ranking.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: t.colors.hairline }]}>
              <View style={[styles.rankBadge, { backgroundColor: withAlpha(r.sub.color, t.dark ? 0.22 : 0.14) }]}>
                <MCI name={iconForCategory(r.sub.category) as any} size={18} color={r.sub.color} />
              </View>
              <View style={{ flex: 1, marginLeft: space.md }}>
                <Text numberOfLines={1} style={{ color: t.colors.text, fontFamily: fontFamily.bold, fontSize: 15 }}>{r.sub.name}</Text>
                <View style={[styles.track, { backgroundColor: t.colors.surfaceVariant }]}>
                  <View style={{ height: '100%', borderRadius: radius.pill, width: `${Math.max(8, (r.monthly / maxRank) * 100)}%`, backgroundColor: r.sub.color }} />
                </View>
              </View>
              <Text style={{ color: t.colors.text, fontFamily: fontFamily.bold, fontSize: 14, marginLeft: space.md }}>
                {fmtMoney(r.monthly, currency)}
              </Text>
            </View>
          ))}
        </SoftCard>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  rankRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  rankBadge: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  track: { height: 6, borderRadius: 999, marginTop: 6, overflow: 'hidden' },
});
