import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { initDb } from '@/db/client';
import { useSubscriptionsStore } from '@/stores/subscriptionsStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { rescheduleAll } from '@/services/notifications';

export function DbBootstrap({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const loadSubs = useSubscriptionsStore((s) => s.load);
  const loadSettings = useSettingsStore((s) => s.load);
  const subs = useSubscriptionsStore((s) => s.items);
  const subsLoaded = useSubscriptionsStore((s) => s.loaded);
  const notifyDays = useSettingsStore((s) => s.notifyDaysBefore);
  const settingsLoaded = useSettingsStore((s) => s.loaded);

  useEffect(() => {
    (async () => {
      try {
        await initDb();
        await Promise.all([loadSubs(), loadSettings()]);
        setReady(true);
      } catch (e: any) {
        setErr(String(e?.message ?? e));
      }
    })();
  }, [loadSubs, loadSettings]);

  useEffect(() => {
    if (!ready || !subsLoaded || !settingsLoaded) return;
    rescheduleAll(subs, notifyDays).catch(() => {});
  }, [ready, subsLoaded, settingsLoaded, subs, notifyDays]);

  if (err) {
    return (
      <View style={styles.center}>
        <Text variant="titleMedium">Error iniciando la base de datos</Text>
        <Text>{err}</Text>
      </View>
    );
  }
  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  return <>{children}</>;
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 16 },
});
