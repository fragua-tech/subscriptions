import React, { useMemo, useState } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { FAB, Searchbar, SegmentedButtons, Text, useTheme } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useSubscriptionsStore } from '@/stores/subscriptionsStore';
import { SubscriptionCard } from '@/components/SubscriptionCard';
import { EmptyState } from '@/components/EmptyState';

type Filter = 'all' | 'active' | 'paused';

export default function SubscriptionsScreen() {
  const t = useTheme();
  const router = useRouter();
  const subs = useSubscriptionsStore((s) => s.items);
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

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.background }}>
      <View style={styles.controls}>
        <Searchbar
          placeholder="Buscar"
          value={q}
          onChangeText={setQ}
          style={{ backgroundColor: t.colors.surfaceVariant }}
        />
        <SegmentedButtons
          value={filter}
          onValueChange={(v) => setFilter(v as Filter)}
          buttons={[
            { value: 'active', label: 'Activas' },
            { value: 'paused', label: 'Pausadas' },
            { value: 'all', label: 'Todas' },
          ]}
        />
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(s) => s.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 96 }}
        ListEmptyComponent={
          <EmptyState
            title={subs.length === 0 ? 'Aún no hay suscripciones' : 'Sin resultados'}
            hint={subs.length === 0 ? 'Pulsa + para añadir la primera.' : 'Prueba a cambiar el filtro o la búsqueda.'}
          />
        }
        renderItem={({ item }) => (
          <SubscriptionCard sub={item} onPress={() => router.push(`/subscription/${item.id}`)} />
        )}
      />
      <FAB icon="plus" style={[styles.fab, { backgroundColor: t.colors.primary }]} color={t.colors.onPrimary} onPress={() => router.push('/subscription/new')} />
    </View>
  );
}

const styles = StyleSheet.create({
  controls: { padding: 16, gap: 12 },
  fab: { position: 'absolute', right: 16, bottom: 24 },
});
