import React, { useState } from 'react';
import { Alert, ScrollView, View, StyleSheet } from 'react-native';
import { Button, Divider, List, SegmentedButtons, Snackbar, Text, TextInput, useTheme } from 'react-native-paper';
import { useSettingsStore } from '@/stores/settingsStore';
import { useSubscriptionsStore } from '@/stores/subscriptionsStore';
import { exportToJson, importFromJson } from '@/services/exportData';
import type { ThemeMode } from '@/domain/types';

export default function SettingsScreen() {
  const t = useTheme();
  const { themeMode, currency, notifyDaysBefore, setTheme, setCurrency, setNotifyDays } = useSettingsStore();
  const reload = useSubscriptionsStore((s) => s.load);
  const clearAll = useSubscriptionsStore((s) => s.clearAll);
  const [currencyDraft, setCurrencyDraft] = useState(currency);
  const [snack, setSnack] = useState<string | null>(null);

  const askClear = () => {
    Alert.alert('Borrar todas las suscripciones', 'Esta acción es irreversible. ¿Continuar?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Borrar todo',
        style: 'destructive',
        onPress: async () => {
          await clearAll();
          setSnack('Datos borrados');
        },
      },
    ]);
  };

  const onExport = async () => {
    try {
      await exportToJson();
    } catch (e: any) {
      setSnack('Error al exportar: ' + (e?.message ?? e));
    }
  };

  const onImport = async () => {
    try {
      const res = await importFromJson();
      if (res) {
        await reload();
        setSnack(`Importadas ${res.imported} suscripciones`);
      }
    } catch (e: any) {
      setSnack('Error al importar: ' + (e?.message ?? e));
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.colors.background }} contentContainerStyle={styles.scroll}>
      <List.Subheader>Apariencia</List.Subheader>
      <SegmentedButtons
        value={themeMode}
        onValueChange={(v) => setTheme(v as ThemeMode)}
        buttons={[
          { value: 'light', label: 'Claro' },
          { value: 'dark', label: 'Oscuro' },
          { value: 'system', label: 'Sistema' },
        ]}
      />

      <Divider style={{ marginVertical: 16 }} />

      <List.Subheader>Moneda por defecto</List.Subheader>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput
          mode="outlined"
          value={currencyDraft}
          onChangeText={(v) => setCurrencyDraft(v.toUpperCase().slice(0, 3))}
          autoCapitalize="characters"
          style={{ flex: 1 }}
        />
        <Button mode="contained" onPress={async () => { await setCurrency(currencyDraft); setSnack('Moneda guardada'); }}>
          Guardar
        </Button>
      </View>

      <Divider style={{ marginVertical: 16 }} />

      <List.Subheader>Avisos de renovación</List.Subheader>
      <Text variant="bodyLarge" style={{ color: t.colors.onSurfaceVariant }}>
        Días de antelación (0 = desactivado). Se aplicará si concedes permiso de notificaciones.
      </Text>
      <SegmentedButtons
        value={String(notifyDaysBefore)}
        onValueChange={(v) => setNotifyDays(Number(v))}
        buttons={[
          { value: '0', label: 'Off' },
          { value: '1', label: '1d' },
          { value: '2', label: '2d' },
          { value: '7', label: '7d' },
        ]}
        style={{ marginTop: 8 }}
      />

      <Divider style={{ marginVertical: 16 }} />

      <List.Subheader>Datos</List.Subheader>
      <View style={{ gap: 8 }}>
        <Button mode="outlined" icon="export" onPress={onExport}>Exportar JSON</Button>
        <Button mode="outlined" icon="import" onPress={onImport}>Importar JSON (reemplaza)</Button>
        <Button mode="text" textColor={t.colors.error} icon="trash-can-outline" onPress={askClear}>
          Borrar todas las suscripciones
        </Button>
      </View>

      <Snackbar visible={!!snack} onDismiss={() => setSnack(null)} duration={3000}>
        {snack ?? ''}
      </Snackbar>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 32 },
});
