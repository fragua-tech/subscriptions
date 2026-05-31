import React from 'react';
import { useRouter } from 'expo-router';
import { SubscriptionForm } from '@/components/SubscriptionForm';
import { useSubscriptionsStore } from '@/stores/subscriptionsStore';
import { useSettingsStore } from '@/stores/settingsStore';

export default function NewSubscription() {
  const router = useRouter();
  const create = useSubscriptionsStore((s) => s.create);
  const currency = useSettingsStore((s) => s.currency);

  return (
    <SubscriptionForm
      defaultCurrency={currency}
      submitLabel="Crear"
      onSubmit={async (v) => {
        await create(v);
        router.back();
      }}
    />
  );
}
