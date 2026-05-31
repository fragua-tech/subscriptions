import React, { useState } from 'react';
import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text } from 'react-native-paper';
import { SubscriptionForm } from '@/components/SubscriptionForm';
import { useSubscriptionsStore } from '@/stores/subscriptionsStore';
import { useSettingsStore } from '@/stores/settingsStore';

export default function EditSubscription() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const sub = useSubscriptionsStore((s) => s.items.find((x) => x.id === id));
  const update = useSubscriptionsStore((s) => s.update);
  const remove = useSubscriptionsStore((s) => s.remove);
  const currency = useSettingsStore((s) => s.currency);
  const [busy, setBusy] = useState(false);

  if (!sub) return <Text style={{ padding: 16 }}>Suscripción no encontrada.</Text>;

  const askDelete = () => {
    Alert.alert('Borrar suscripción', `¿Borrar "${sub.name}"? Esta acción no se puede deshacer.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Borrar',
        style: 'destructive',
        onPress: async () => {
          setBusy(true);
          await remove(sub.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <SubscriptionForm
      initial={sub}
      defaultCurrency={currency}
      submitLabel={busy ? 'Guardando…' : 'Guardar cambios'}
      onSubmit={async (v) => {
        await update(sub.id, v);
        router.back();
      }}
      onDelete={askDelete}
    />
  );
}
