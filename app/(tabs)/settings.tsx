import React, { useState } from 'react';
import { Alert, ScrollView, View, StyleSheet, TextInput, Pressable } from 'react-native';
import { Snackbar, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MCI from '@expo/vector-icons/MaterialCommunityIcons';
import { useSettingsStore } from '@/stores/settingsStore';
import { useSubscriptionsStore } from '@/stores/subscriptionsStore';
import { exportToJson, importFromJson } from '@/services/exportData';
import { currencySymbol } from '@/utils/currency';
import type { ThemeMode } from '@/domain/types';
import { useAppTheme, fontFamily } from '@/ui/theme';
import { SoftCard, SectionHeader, Segmented } from '@/ui/primitives';
import { space, radius, withAlpha } from '@/ui/tokens';

function DataRow({ icon, label, color, bg, onPress, last }: { icon: string; label: string; color: string; bg: string; onPress: () => void; last?: boolean }) {
  const t = useAppTheme();
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.dataRow, !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: t.colors.hairline }, pressed && { opacity: 0.6 }]}>
      <View style={[styles.dataIcon, { backgroundColor: bg }]}>
        <MCI name={icon as any} size={20} color={color} />
      </View>
      <Text style={{ flex: 1, marginLeft: space.md, color: t.colors.text, fontFamily: fontFamily.semibold, fontSize: 15 }}>{label}</Text>
      <MCI name="chevron-right" size={20} color={t.colors.textFaint} />
    </Pressable>
  );
}

export default function SettingsScreen() {
  const t = useAppTheme();
  const insets = useSafeAreaInsets();
  const { themeMode, currency, notifyDaysBefore, setTheme, setCurrency, setNotifyDays } = useSettingsStore();
  const reload = useSubscriptionsStore((s) => s.load);
  const clearAll = useSubscriptionsStore((s) => s.clearAll);
  const [currencyDraft, setCurrencyDraft] = useState(currency);
  const [snack, setSnack] = useState<string | null>(null);

  const askClear = () => {
    Alert.alert('Borrar todas las suscripciones', 'Esta acción es irreversible. ¿Continuar?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Borrar todo', style: 'destructive', onPress: async () => { await clearAll(); setSnack('Datos borrados'); } },
    ]);
  };
  const onExport = async () => { try { await exportToJson(); } catch (e: any) { setSnack('Error al exportar: ' + (e?.message ?? e)); } };
  const onImport = async () => {
    try { const res = await importFromJson(); if (res) { await reload(); setSnack(`Importadas ${res.imported} suscripciones`); } }
    catch (e: any) { setSnack('Error al importar: ' + (e?.message ?? e)); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.background }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.lg, paddingTop: insets.top + space.md, paddingBottom: 130 }} showsVerticalScrollIndicator={false}>
        <Text style={{ color: t.colors.text, fontFamily: fontFamily.extrabold, fontSize: 28, marginBottom: space.xl }}>Ajustes</Text>

        {/* Apariencia */}
        <SectionHeader title="Apariencia" />
        <Segmented
          value={themeMode}
          onChange={(v) => setTheme(v as ThemeMode)}
          options={[
            { value: 'light', label: 'Claro', icon: 'white-balance-sunny' },
            { value: 'dark', label: 'Oscuro', icon: 'weather-night' },
            { value: 'system', label: 'Auto', icon: 'cellphone' },
          ]}
        />

        {/* Moneda */}
        <SectionHeader title="Moneda" style={{ marginTop: space.xxl }} />
        <Text style={{ color: t.colors.textMuted, fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 19, marginBottom: space.md }}>
          Se usa en todas tus suscripciones. Código de 3 letras (EUR, USD, GBP…).
        </Text>
        <SoftCard elevation={1}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            <View style={[styles.currencyInput, { backgroundColor: t.colors.surfaceVariant }]}>
              <View style={[styles.symbolChip, { backgroundColor: t.colors.surface }]}>
                <Text style={{ color: t.colors.primary, fontFamily: fontFamily.bold, fontSize: 16 }}>{currencySymbol(currencyDraft)}</Text>
              </View>
              <TextInput
                value={currencyDraft}
                onChangeText={(v) => setCurrencyDraft(v.toUpperCase().slice(0, 3))}
                autoCapitalize="characters"
                placeholder="EUR"
                placeholderTextColor={t.colors.textFaint}
                style={{ flex: 1, marginLeft: 10, color: t.colors.text, fontFamily: fontFamily.bold, fontSize: 16, padding: 0 }}
              />
            </View>
            <Pressable
              onPress={async () => { await setCurrency(currencyDraft); setSnack('Moneda guardada'); }}
              style={({ pressed }) => [styles.saveBtn, { backgroundColor: t.colors.primary }, pressed && { opacity: 0.85 }]}
            >
              <Text style={{ color: t.colors.onPrimary, fontFamily: fontFamily.bold, fontSize: 15 }}>Guardar</Text>
            </Pressable>
          </View>
        </SoftCard>

        {/* Avisos */}
        <SectionHeader title="Avisos de renovación" style={{ marginTop: space.xxl }} />
        <Text style={{ color: t.colors.textMuted, fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 19, marginBottom: space.md }}>
          Días de antelación para avisarte (0 = desactivado). Requiere permiso de notificaciones.
        </Text>
        <Segmented
          value={String(notifyDaysBefore)}
          onChange={(v) => setNotifyDays(Number(v))}
          options={[
            { value: '0', label: 'Off' },
            { value: '1', label: '1 día' },
            { value: '2', label: '2 días' },
            { value: '7', label: '7 días' },
          ]}
        />

        {/* Datos */}
        <SectionHeader title="Datos" style={{ marginTop: space.xxl }} />
        <SoftCard elevation={1} padded={false} style={{ paddingHorizontal: space.lg }}>
          <DataRow icon="tray-arrow-up" label="Exportar JSON" color={t.colors.primary} bg={withAlpha(t.colors.primary, t.dark ? 0.2 : 0.12)} onPress={onExport} />
          <DataRow icon="tray-arrow-down" label="Importar JSON (reemplaza)" color={t.colors.accent} bg={withAlpha(t.colors.accent, t.dark ? 0.2 : 0.12)} onPress={onImport} />
          <DataRow icon="trash-can-outline" label="Borrar todas las suscripciones" color={t.colors.error} bg={withAlpha(t.colors.error, t.dark ? 0.2 : 0.12)} onPress={askClear} last />
        </SoftCard>

        <Text style={{ color: t.colors.textFaint, fontFamily: fontFamily.medium, fontSize: 12, textAlign: 'center', marginTop: space.xxl }}>
          Subs · gestor de suscripciones
        </Text>
      </ScrollView>

      <Snackbar visible={!!snack} onDismiss={() => setSnack(null)} duration={3000} style={{ marginBottom: insets.bottom + 80 }}>
        {snack ?? ''}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  dataRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  dataIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  currencyInput: { flex: 1, height: 48, borderRadius: radius.md, paddingHorizontal: 6, flexDirection: 'row', alignItems: 'center' },
  symbolChip: { minWidth: 40, height: 36, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  saveBtn: { height: 48, paddingHorizontal: space.xl, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});
