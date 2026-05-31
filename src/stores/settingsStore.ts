import { create } from 'zustand';
import type { AppSettings, ThemeMode } from '@/domain/types';
import { settingsRepo } from '@/db/repositories';

const DEFAULTS: AppSettings = {
  themeMode: 'system',
  currency: 'EUR',
  notifyDaysBefore: 2,
};

interface State extends AppSettings {
  loaded: boolean;
  load: () => Promise<void>;
  setTheme: (m: ThemeMode) => Promise<void>;
  setCurrency: (c: string) => Promise<void>;
  setNotifyDays: (d: number) => Promise<void>;
}

export const useSettingsStore = create<State>((set) => ({
  ...DEFAULTS,
  loaded: false,
  async load() {
    const s = await settingsRepo.getAll();
    set({ ...DEFAULTS, ...s, loaded: true });
  },
  async setTheme(m) {
    await settingsRepo.set('themeMode', m);
    set({ themeMode: m });
  },
  async setCurrency(c) {
    await settingsRepo.set('currency', c);
    set({ currency: c });
  },
  async setNotifyDays(d) {
    await settingsRepo.set('notifyDaysBefore', d);
    set({ notifyDaysBefore: d });
  },
}));
