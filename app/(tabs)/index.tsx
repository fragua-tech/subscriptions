import React, { useMemo } from 'react';
import { ScrollView, View, StyleSheet, Pressable } from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import MCI from '@expo/vector-icons/MaterialCommunityIcons';
import { useSubscriptionsStore } from '@/stores/subscriptionsStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { spendForMonth, upcomingRenewals, totalMonthlyEquivalent, nextCharge } from '@/services/calculations';
import { RenewalRow } from '@/components/RenewalRow';
import { EmptyState } from '@/components/EmptyState';
import { fmtMoney } from '@/utils/currency';
import { useAppTheme, fontFamily } from '@/ui/theme';
import { GradientHero, SoftCard, SectionHeader, Pill } from '@/ui/primitives';
import { NativeAdCard } from '@/ads/NativeAdCard';
import { space, withAlpha, tone, radius, softShadow } from '@/ui/tokens';
import { iconForCategory } from '@/ui/icons';

function greeting(h: number) {
  if (h < 6) return 'Buenas noches';
  if (h < 13) return 'Buenos días';
  if (h < 21) return 'Buenas tardes';
  return 'Buenas noches';
}

export default function HomeScreen() {
  const t = useAppTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const subs = useSubscriptionsStore((s) => s.items);
  const currency = useSettingsStore((s) => s.currency);

  const now = useMemo(() => new Date(), []);
  const monthSpend = useMemo(() => spendForMonth(subs, now.getFullYear(), now.getMonth()), [subs, now]);
  const eqMonthly = useMemo(() => totalMonthlyEquivalent(subs), [subs]);
  const upcoming = useMemo(() => upcomingRenewals(subs, 60, now), [subs, now]);
  const next = useMemo(() => nextCharge(subs, now), [subs, now]);
  const activeCount = subs.filter((s) => s.active).length;

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.background }}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + space.md }]} showsVerticalScrollIndicator={false}>
        {/* Saludo */}
        <View style={styles.greetRow}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: t.colors.textMuted, fontFamily: fontFamily.semibold, fontSize: 15 }}>{greeting(now.getHours())} 👋</Text>
            <Text style={{ color: t.colors.text, fontFamily: fontFamily.extrabold, fontSize: 26, marginTop: 2 }}>Tus suscripciones</Text>
          </View>
        </View>

        {/* Héroe degradado */}
        <GradientHero style={{ marginTop: space.lg }}>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontFamily: fontFamily.bold, fontSize: 12, letterSpacing: 0.8, textTransform: 'uppercase' }}>
            Gasto mensual equivalente
          </Text>
          <Text style={{ color: '#FFFFFF', fontFamily: fontFamily.extrabold, fontSize: 46, marginTop: 4 }}>
            {fmtMoney(eqMonthly, currency)}
          </Text>
          <View style={styles.heroChips}>
            <View style={styles.heroChip}>
              <MCI name="calendar-month" size={14} color="#FFFFFF" />
              <Text style={styles.heroChipText}>Este mes {fmtMoney(monthSpend, currency)}</Text>
            </View>
            <View style={styles.heroChip}>
              <MCI name="check-decagram" size={14} color="#FFFFFF" />
              <Text style={styles.heroChipText}>{activeCount} {activeCount === 1 ? 'activa' : 'activas'}</Text>
            </View>
          </View>
        </GradientHero>

        {/* Próximo cobro destacado */}
        {next ? (
          <SoftCard
            elevation={1}
            style={{ marginTop: space.lg }}
            onPress={() => router.push(`/subscription/${next.sub.id}`)}
          >
            <View style={styles.nextRow}>
              <View style={[styles.nextBadge, { backgroundColor: withAlpha(next.sub.color, t.dark ? 0.22 : 0.14) }]}>
                <MCI name={iconForCategory(next.sub.category) as any} size={26} color={next.sub.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: t.colors.textMuted, fontFamily: fontFamily.semibold, fontSize: 12, letterSpacing: 0.4, textTransform: 'uppercase' }}>
                  Próximo cobro
                </Text>
                <Text style={{ color: t.colors.text, fontFamily: fontFamily.bold, fontSize: 18, marginTop: 1 }} numberOfLines={1}>
                  {next.sub.name}
                </Text>
              </View>
              <Pill
                label={next.daysLeft === 0 ? 'hoy' : next.daysLeft === 1 ? 'mañana' : `en ${next.daysLeft}d`}
                bg={tone(t.colors, next.daysLeft <= 1 ? 'error' : next.daysLeft <= 7 ? 'warning' : 'accent').bg}
                fg={tone(t.colors, next.daysLeft <= 1 ? 'error' : next.daysLeft <= 7 ? 'warning' : 'accent').fg}
              />
            </View>
          </SoftCard>
        ) : null}

        {/* Próximas renovaciones */}
        <SectionHeader title="Próximas renovaciones" style={{ marginTop: space.xxl }} />
        {upcoming.length === 0 ? (
          <SoftCard elevation={1}>
            {activeCount === 0 ? (
              <EmptyState
                icon="rocket-launch-outline"
                title="Empieza por aquí"
                hint="Añade tu primera suscripción para ver tu gasto y tus próximas renovaciones."
              />
            ) : (
              <EmptyState
                icon="party-popper"
                title="Todo tranquilo"
                hint="Ninguna de tus suscripciones activas renueva en los próximos 60 días."
              />
            )}
          </SoftCard>
        ) : (
          <SoftCard elevation={1} style={{ paddingVertical: space.xs }}>
            {upcoming.map((it, i) => (
              <RenewalRow key={it.sub.id} item={it} last={i === upcoming.length - 1} />
            ))}
          </SoftCard>
        )}

        <NativeAdCard style={{ marginTop: space.xxl }} />

        <View style={{ height: 110 }} />
      </ScrollView>

      {/* FAB */}
      <Pressable
        onPress={() => router.push('/subscription/new')}
        style={({ pressed }) => [
          styles.fab,
          { backgroundColor: t.colors.primary, bottom: insets.bottom + 90 },
          softShadow(3, t.dark),
          pressed && { transform: [{ scale: 0.94 }] },
        ]}
      >
        <MCI name="plus" size={28} color={t.colors.onPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: space.lg, paddingBottom: space.xxl },
  greetRow: { flexDirection: 'row', alignItems: 'center' },
  heroChips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.lg },
  heroChip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.pill },
  heroChipText: { color: '#FFFFFF', fontFamily: fontFamily.semibold, fontSize: 13 },
  nextRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  nextBadge: { width: 52, height: 52, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  fab: { position: 'absolute', right: space.xl, width: 60, height: 60, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
