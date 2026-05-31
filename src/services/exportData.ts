import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { subscriptionsRepo } from '@/db/repositories';
import type { Subscription } from '@/domain/types';
import { nowISO } from '@/utils/date';

interface ExportPayload {
  version: 1;
  exportedAt: string;
  subscriptions: Subscription[];
}

export async function exportToJson(): Promise<void> {
  const subs = await subscriptionsRepo.list();
  const payload: ExportPayload = { version: 1, exportedAt: nowISO(), subscriptions: subs };
  const path = FileSystem.cacheDirectory + `subs-export-${Date.now()}.json`;
  await FileSystem.writeAsStringAsync(path, JSON.stringify(payload, null, 2));
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(path, { mimeType: 'application/json', dialogTitle: 'Exportar suscripciones' });
  }
}

export async function importFromJson(): Promise<{ imported: number } | null> {
  const res = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
  if (res.canceled || !res.assets?.[0]) return null;
  const raw = await FileSystem.readAsStringAsync(res.assets[0].uri);
  const parsed = JSON.parse(raw) as ExportPayload;
  if (parsed?.version !== 1 || !Array.isArray(parsed.subscriptions)) {
    throw new Error('Formato inválido');
  }
  await subscriptionsRepo.replaceAll(parsed.subscriptions);
  return { imported: parsed.subscriptions.length };
}
