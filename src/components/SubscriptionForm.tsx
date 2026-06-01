import React, { useState } from 'react';
import { ScrollView, View, StyleSheet, Platform, TextInput, Pressable, Switch } from 'react-native';
import { Text } from 'react-native-paper';
import type { Subscription, BillingCycle } from '@/domain/types';
import { ColorPicker } from './ColorPicker';
import { PALETTE, useAppTheme, fontFamily } from '@/ui/theme';
import { Segmented, SoftCard, SectionHeader } from '@/ui/primitives';
import { space, radius, softShadow } from '@/ui/tokens';
import { todayISO } from '@/utils/date';
import { currencySymbol } from '@/utils/currency';

export interface FormValues {
  name: string;
  color: string;
  price: number;
  currency: string;
  startDate: string;
  billingCycle: BillingCycle;
  customCycleDays?: number;
  notes?: string;
  category?: string;
  active: boolean;
}

interface Props {
  initial?: Partial<Subscription>;
  defaultCurrency: string;
  onSubmit: (v: FormValues) => Promise<void> | void;
  onDelete?: () => Promise<void> | void;
  submitLabel?: string;
}

function Field({ label, children, hint, error }: { label: string; children: React.ReactNode; hint?: string; error?: string }) {
  const t = useAppTheme();
  return (
    <View style={{ marginBottom: space.lg }}>
      <Text style={{ color: t.colors.textMuted, fontFamily: fontFamily.semibold, fontSize: 13, marginBottom: 6 }}>{label}</Text>
      {children}
      {error ? (
        <Text style={{ color: t.colors.error, fontFamily: fontFamily.medium, fontSize: 12, marginTop: 4 }}>{error}</Text>
      ) : hint ? (
        <Text style={{ color: t.colors.textFaint, fontFamily: fontFamily.regular, fontSize: 12, marginTop: 4 }}>{hint}</Text>
      ) : null}
    </View>
  );
}

export function SubscriptionForm({ initial, defaultCurrency, onSubmit, onDelete, submitLabel = 'Guardar' }: Props) {
  const t = useAppTheme();
  const [name, setName] = useState(initial?.name ?? '');
  const [color, setColor] = useState(initial?.color ?? PALETTE[0]);
  const [priceStr, setPriceStr] = useState(initial?.price != null ? String(initial.price) : '');
  const [startDate, setStartDate] = useState(initial?.startDate ?? todayISO());
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(initial?.billingCycle ?? 'monthly');
  const [customCycleDays, setCustomCycleDays] = useState<string>(initial?.customCycleDays ? String(initial.customCycleDays) : '30');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [category, setCategory] = useState(initial?.category ?? '');
  const [active, setActive] = useState<boolean>(initial?.active ?? true);
  const [error, setError] = useState<string | null>(null);

  const priceNum = Number(priceStr.replace(',', '.'));
  const dateValid = /^\d{4}-\d{2}-\d{2}$/.test(startDate);
  const customValid = billingCycle !== 'custom' || Number(customCycleDays) > 0;
  const valid = name.trim().length > 0 && !isNaN(priceNum) && priceNum >= 0 && dateValid && customValid;

  const inputStyle = {
    backgroundColor: t.colors.surfaceVariant,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    height: 50,
    color: t.colors.text,
    fontFamily: fontFamily.semibold,
    fontSize: 16,
  } as const;

  const submit = async () => {
    if (!valid) { setError('Revisa los campos marcados'); return; }
    setError(null);
    await onSubmit({
      name: name.trim(),
      color,
      price: priceNum,
      currency: defaultCurrency,
      startDate,
      billingCycle,
      customCycleDays: billingCycle === 'custom' ? Number(customCycleDays) : undefined,
      notes: notes.trim() || undefined,
      category: category.trim() || undefined,
      active,
    });
  };

  return (
    <ScrollView
      style={{ backgroundColor: t.colors.background }}
      contentContainerStyle={styles.box}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Field label="Nombre">
        <TextInput value={name} onChangeText={setName} placeholder="Netflix, Spotify…" placeholderTextColor={t.colors.textFaint} style={inputStyle} />
      </Field>

      <Field label="Precio" hint={`Moneda: ${currencySymbol(defaultCurrency)} ${defaultCurrency} · se cambia en Ajustes`}>
        <View style={[styles.priceBox, { backgroundColor: t.colors.surfaceVariant }]}>
          <Text style={{ color: t.colors.textMuted, fontFamily: fontFamily.bold, fontSize: 18, marginRight: 8 }}>{currencySymbol(defaultCurrency)}</Text>
          <TextInput
            value={priceStr}
            onChangeText={setPriceStr}
            keyboardType={Platform.OS === 'ios' ? 'decimal-pad' : 'numeric'}
            placeholder="0.00"
            placeholderTextColor={t.colors.textFaint}
            style={{ flex: 1, color: t.colors.text, fontFamily: fontFamily.bold, fontSize: 18, padding: 0 }}
          />
          <View style={[styles.currencyTag, { backgroundColor: t.colors.surface }]}>
            <Text style={{ color: t.colors.primary, fontFamily: fontFamily.bold, fontSize: 14 }}>{defaultCurrency}</Text>
          </View>
        </View>
      </Field>

      <Field label="Ciclo de facturación">
        <Segmented
          value={billingCycle}
          onChange={(v) => setBillingCycle(v as BillingCycle)}
          options={[
            { value: 'monthly', label: 'Mes' },
            { value: 'quarterly', label: 'Trim' },
            { value: 'semiannual', label: 'Sem' },
            { value: 'annual', label: 'Año' },
            { value: 'custom', label: 'Otro' },
          ]}
        />
      </Field>

      {billingCycle === 'custom' ? (
        <Field label="Cada cuántos días">
          <TextInput value={customCycleDays} onChangeText={setCustomCycleDays} keyboardType="numeric" style={inputStyle} placeholderTextColor={t.colors.textFaint} />
        </Field>
      ) : null}

      <Field label="Fecha de inicio" error={!dateValid ? 'Formato esperado: YYYY-MM-DD' : undefined} hint="Formato YYYY-MM-DD">
        <TextInput value={startDate} onChangeText={setStartDate} autoCapitalize="none" placeholder="2026-01-15" placeholderTextColor={t.colors.textFaint} style={inputStyle} />
      </Field>

      <Field label="Color identificador">
        <ColorPicker value={color} onChange={setColor} />
      </Field>

      <Field label="Categoría (opcional)">
        <TextInput value={category} onChangeText={setCategory} placeholder="Música, Juegos, IA…" placeholderTextColor={t.colors.textFaint} style={inputStyle} />
      </Field>

      <Field label="Notas (opcional)">
        <TextInput
          value={notes}
          onChangeText={setNotes}
          multiline
          placeholder="Lo que quieras recordar"
          placeholderTextColor={t.colors.textFaint}
          style={[inputStyle, { height: 90, paddingTop: 14, textAlignVertical: 'top' }]}
        />
      </Field>

      <SoftCard elevation={0} style={{ backgroundColor: t.colors.surfaceVariant }}>
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: t.colors.text, fontFamily: fontFamily.bold, fontSize: 16 }}>Suscripción activa</Text>
            <Text style={{ color: t.colors.textMuted, fontFamily: fontFamily.regular, fontSize: 13, marginTop: 1 }}>
              Las pausadas no cuentan en tu gasto.
            </Text>
          </View>
          <Switch value={active} onValueChange={setActive} trackColor={{ true: t.colors.primary }} thumbColor="#FFFFFF" />
        </View>
      </SoftCard>

      {error ? <Text style={{ color: t.colors.error, fontFamily: fontFamily.medium, fontSize: 13, marginTop: space.md }}>{error}</Text> : null}

      <Pressable
        onPress={submit}
        disabled={!valid}
        style={({ pressed }) => [styles.submit, { backgroundColor: valid ? t.colors.primary : t.colors.surfaceVariant }, valid && softShadow(2, t.dark), pressed && { opacity: 0.9 }]}
      >
        <Text style={{ color: valid ? t.colors.onPrimary : t.colors.textFaint, fontFamily: fontFamily.bold, fontSize: 16 }}>{submitLabel}</Text>
      </Pressable>

      {onDelete ? (
        <Pressable onPress={onDelete} style={({ pressed }) => [styles.delete, pressed && { opacity: 0.6 }]}>
          <Text style={{ color: t.colors.error, fontFamily: fontFamily.semibold, fontSize: 15 }}>Borrar suscripción</Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  box: { padding: space.lg, paddingBottom: 80 },
  priceBox: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.md, paddingLeft: space.lg, paddingRight: 6, height: 50 },
  currencyTag: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.sm, marginLeft: 8 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  submit: { height: 54, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', marginTop: space.md },
  delete: { height: 48, alignItems: 'center', justifyContent: 'center', marginTop: space.sm },
});
