import React, { useMemo, useState } from 'react';
import { View, FlatList, StyleSheet, TextInput, Pressable } from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import MCI from '@expo/vector-icons/MaterialCommunityIcons';
import { useSubscriptionsStore } from '@/stores/subscriptionsStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { totalMonthlyEquivalent } from '@/services/calculations';
import { SubscriptionCard } from '@/components/SubscriptionCard';
import { EmptyState } from '@/components/EmptyState';
import { fmtMoney } from '@/utils/currency';
import { useAppTheme, fontFamily } from '@/ui/theme';
import { Segmented } from '@/ui/primitives';
import { NativeAdCard } from '@/ads/NativeAdCard';
import { space, radius, softShadow } from '@/ui/tokens';

type Filter = 'all' | 'active' | 'paused';

export default function SubscriptionsScreen() {
  const t = useAppTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const subs = useSubscriptionsStore((s) => s.items);
  const currency = useSettingsStore((s) => s.currency);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('active');

  const filtered = useMemo(() => {
    const norm = q.trim().toLowerCase();
    return subs.filter((s) => {
      if (filter === 'active' && !s.active) return false;
      if (filter === 'paused' && s.active) return false;
      if (norm && !(s.name.toLowerCase().includes(norm) || (s.category ?? '').toLowerCase().includes(norm))) return false;
      return true;
    });
  }, [subs, q, filter]);

  const monthlyTotal = useMemo(() => totalMonthlyEquivalent(filtered.filter((s) => s.active)), [filtered]);

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.background }}>
      <FlatList
        data={filtered}
        keyExtractor={(s) => s.id}
        contentContainerStyle={{ paddingHorizontal: space.lg, paddingTop: insets.top + space.md, paddingBottom: 130 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={{ marginBottom: space.md }}>
            <Text style={{ color: t.colors.text, fontFamily: fontFamily.extrabold, fontSize: 28 }}>Suscripciones</Text>
            <Text style={{ color: t.colors.textMuted, fontFamily: fontFamily.medium, fontSize: 14, marginTop: 2 }}>
              {filtered.length} {filtered.length === 1 ? 'suscripción' : 'suscripciones'} · {fmtMoney(monthlyTotal, currency)}/mes
            </Text>

            {/* Buscador */}
            <View style={[styles.search, { backgroundColor: t.colors.surfaceVariant }]}>
              <MCI name="magnify" size={20} color={t.colors.textMuted} />
              <TextInput
                placeholder="Buscar por nombre o categoría"
                placeholderTextColor={t.colors.textFaint}
                value={q}
                onChangeText={setQ}
                style={{ flex: 1, marginLeft: 8, color: t.colors.text, fontFamily: fontFamily.medium, fontSize: 15, padding: 0 }}
              />
              {q ? (
                <Pressable onPress={() => setQ('')} hitSlop={8}>
                  <MCI name="close-circle" size={18} color={t.colors.textFaint} />
                </Pressable>
              ) : null}
            </View>

            {/* Filtros */}
            <Segmented
              style={{ marginTop: space.md }}
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'active', label: 'Activas' },
                { value: 'paused', label: 'Pausadas' },
                { value: 'all', label: 'Todas' },
              ]}
            />
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon={subs.length === 0 ? 'rocket-launch-outline' : 'magnify-scan'}
            title={subs.length === 0 ? 'Aún no hay suscripciones' : 'Sin resultados'}
            hint={subs.length === 0 ? 'Pulsa el botón + para añadir la primera.' : 'Prueba a cambiar el filtro o la búsqueda.'}
          />
        }
        ListFooterComponent={filtered.length > 0 ? <NativeAdCard style={{ marginTop: space.sm }} /> : null}
        renderItem={({ item }) => (
          <SubscriptionCard sub={item} onPress={() => router.push(`/subscription/${item.id}`)} />
        )}
      />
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
  search: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.pill, paddingHorizontal: space.lg, height: 50, marginTop: space.lg },
  fab: { position: 'absolute', right: space.xl, width: 60, height: 60, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
