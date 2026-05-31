import React, { useMemo } from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { FAB, Text, useTheme } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useSubscriptionsStore } from '@/stores/subscriptionsStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { spendForMonth, upcomingRenewals, totalMonthlyEquivalent } from '@/services/calculations';
import { Stat } from '@/components/Stat';
import { RenewalRow } from '@/components/RenewalRow';
import { EmptyState } from '@/components/EmptyState';
import { fmtMoney } from '@/utils/currency';

export default function HomeScreen() {
  const t = useTheme();
  const router = useRouter();
  const subs = useSubscriptionsStore((s) => s.items);
  const currency = useSettingsStore((s) => s.currency);

  const now = useMemo(() => new Date(), []);
  const monthSpend = useMemo(() => spendForMonth(subs, now.getFullYear(), now.getMonth()), [subs, now]);
  const eqMonthly = useMemo(() => totalMonthlyEquivalent(subs), [subs]);
  const upcoming = useMemo(() => upcomingRenewals(subs, 60, now), [subs, now]);
  const activeCount = subs.filter((s) => s.active).length;

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.background }}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.statsRow}>
          <Stat label="Este mes" value={fmtMoney(monthSpend, currency)} />
          <Stat label="Equiv. mensual" value={fmtMoney(eqMonthly, currency)} hint="normalizado por ciclo" />
        </View>
        <View style={styles.statsRow}>
          <Stat label="Activas" value={String(activeCount)} />
          <Stat
            label="Próximo cobro"
            value={upcoming[0] ? `${upcoming[0].daysLeft}d` : '—'}
            hint={upcoming[0]?.sub.name}
          />
        </View>

        <Text variant="titleLarge" style={[styles.heading, { color: t.colors.onSurface }]}>
          Próximas renovaciones
        </Text>
        {upcoming.length === 0 ? (
          <EmptyState
            title="Sin suscripciones activas"
            hint="Añade tu primera suscripción para empezar a ver renovaciones y gasto mensual."
          />
        ) : (
          <View>
            {upcoming.map((it) => (
              <RenewalRow key={it.sub.id} item={it} />
            ))}
          </View>
        )}
      </ScrollView>
      <FAB icon="plus" style={[styles.fab, { backgroundColor: t.colors.primary }]} color={t.colors.onPrimary} onPress={() => router.push('/subscription/new')} />
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 96, gap: 12 },
  statsRow: { flexDirection: 'row', gap: 12 },
  heading: { marginTop: 16, marginBottom: 4 },
  fab: { position: 'absolute', right: 16, bottom: 24 },
});
