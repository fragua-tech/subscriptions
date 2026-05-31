import React, { useState } from 'react';
import { ScrollView, View, StyleSheet, Platform } from 'react-native';
import { Button, HelperText, SegmentedButtons, Switch, Text, TextInput, useTheme } from 'react-native-paper';
import type { Subscription, BillingCycle } from '@/domain/types';
import { ColorPicker } from './ColorPicker';
import { PALETTE } from '@/ui/theme';
import { todayISO } from '@/utils/date';
import { CURRENCIES } from '@/utils/currency';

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

export function SubscriptionForm({ initial, defaultCurrency, onSubmit, onDelete, submitLabel = 'Guardar' }: Props) {
  const t = useTheme();
  const [name, setName] = useState(initial?.name ?? '');
  const [color, setColor] = useState(initial?.color ?? PALETTE[0]);
  const [priceStr, setPriceStr] = useState(initial?.price != null ? String(initial.price) : '');
  const [currency, setCurrency] = useState(initial?.currency ?? defaultCurrency);
  const [startDate, setStartDate] = useState(initial?.startDate ?? todayISO());
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(initial?.billingCycle ?? 'monthly');
  const [customCycleDays, setCustomCycleDays] = useState<string>(initial?.customCycleDays ? String(initial.customCycleDays) : '30');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [category, setCategory] = useState(initial?.category ?? '');
  const [active, setActive] = useState<boolean>(initial?.active ?? true);
  const [error, setError] = useState<string | null>(null);

  const priceNum = Number(priceStr.replace(',', '.'));
  const dateValid = /^\d{4}-\d{2}-\d{2}$/.test(startDate);
  const customValid = billingCycle !== 'custom' || (Number(customCycleDays) > 0);
  const valid = name.trim().length > 0 && !isNaN(priceNum) && priceNum >= 0 && dateValid && customValid;

  const submit = async () => {
    if (!valid) {
      setError('Revisa el formulario');
      return;
    }
    setError(null);
    await onSubmit({
      name: name.trim(),
      color,
      price: priceNum,
      currency,
      startDate,
      billingCycle,
      customCycleDays: billingCycle === 'custom' ? Number(customCycleDays) : undefined,
      notes: notes.trim() || undefined,
      category: category.trim() || undefined,
      active,
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.box} keyboardShouldPersistTaps="handled">
      <TextInput label="Nombre" value={name} onChangeText={setName} mode="outlined" />
      <View style={styles.row}>
        <TextInput
          label="Precio"
          value={priceStr}
          onChangeText={setPriceStr}
          keyboardType={Platform.OS === 'ios' ? 'decimal-pad' : 'numeric'}
          mode="outlined"
          style={{ flex: 2 }}
        />
        <TextInput
          label="Moneda"
          value={currency}
          onChangeText={(v) => setCurrency(v.toUpperCase().slice(0, 3))}
          mode="outlined"
          autoCapitalize="characters"
          style={{ flex: 1 }}
        />
      </View>
      <HelperText type="info" visible>
        Monedas habituales: {CURRENCIES.join(', ')}
      </HelperText>

      <Text variant="labelLarge" style={{ color: t.colors.onSurface, marginTop: 4 }}>Ciclo de facturación</Text>
      <SegmentedButtons
        value={billingCycle}
        onValueChange={(v) => setBillingCycle(v as BillingCycle)}
        buttons={[
          { value: 'monthly', label: 'Mes' },
          { value: 'quarterly', label: 'Trim' },
          { value: 'semiannual', label: 'Sem' },
          { value: 'annual', label: 'Año' },
          { value: 'custom', label: 'Otro' },
        ]}
      />
      {billingCycle === 'custom' ? (
        <TextInput
          label="Cada cuántos días"
          value={customCycleDays}
          onChangeText={setCustomCycleDays}
          keyboardType="numeric"
          mode="outlined"
        />
      ) : null}

      <TextInput
        label="Fecha de inicio (YYYY-MM-DD)"
        value={startDate}
        onChangeText={setStartDate}
        mode="outlined"
        autoCapitalize="none"
      />
      <HelperText type="error" visible={!dateValid}>
        Formato esperado: YYYY-MM-DD
      </HelperText>

      <Text variant="labelLarge" style={{ color: t.colors.onSurface }}>Color identificador</Text>
      <ColorPicker value={color} onChange={setColor} />

      <TextInput label="Categoría (opcional)" value={category} onChangeText={setCategory} mode="outlined" />
      <TextInput
        label="Notas (opcional)"
        value={notes}
        onChangeText={setNotes}
        mode="outlined"
        multiline
        numberOfLines={3}
      />

      <View style={styles.switchRow}>
        <Text variant="bodyLarge" style={{ color: t.colors.onSurface }}>Activa</Text>
        <Switch value={active} onValueChange={setActive} />
      </View>

      {error ? <HelperText type="error" visible>{error}</HelperText> : null}

      <Button mode="contained" onPress={submit} disabled={!valid} style={{ marginTop: 8 }}>
        {submitLabel}
      </Button>
      {onDelete ? (
        <Button mode="text" textColor={t.colors.error} onPress={onDelete} style={{ marginTop: 4 }}>
          Borrar suscripción
        </Button>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  box: { padding: 16, gap: 8, paddingBottom: 64 },
  row: { flexDirection: 'row', gap: 8 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
});
