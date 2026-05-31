import { create } from 'zustand';
import type { Subscription } from '@/domain/types';
import { subscriptionsRepo } from '@/db/repositories';
import { nowISO, uuid } from '@/utils/date';

interface State {
  items: Subscription[];
  loaded: boolean;
  load: () => Promise<void>;
  create: (input: Omit<Subscription, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Subscription>;
  update: (id: string, patch: Partial<Subscription>) => Promise<void>;
  toggleActive: (id: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
  clearAll: () => Promise<void>;
}

export const useSubscriptionsStore = create<State>((set, get) => ({
  items: [],
  loaded: false,
  async load() {
    const items = await subscriptionsRepo.list();
    set({ items, loaded: true });
  },
  async create(input) {
    const now = nowISO();
    const sub: Subscription = { ...input, id: uuid(), createdAt: now, updatedAt: now };
    await subscriptionsRepo.upsert(sub);
    set({ items: [...get().items, sub] });
    return sub;
  },
  async update(id, patch) {
    const cur = get().items.find((s) => s.id === id);
    if (!cur) return;
    const next: Subscription = { ...cur, ...patch, id, updatedAt: nowISO() };
    await subscriptionsRepo.upsert(next);
    set({ items: get().items.map((s) => (s.id === id ? next : s)) });
  },
  async toggleActive(id) {
    const cur = get().items.find((s) => s.id === id);
    if (!cur) return;
    await get().update(id, { active: !cur.active });
  },
  async remove(id) {
    await subscriptionsRepo.remove(id);
    set({ items: get().items.filter((s) => s.id !== id) });
  },
  async clearAll() {
    await subscriptionsRepo.clear();
    set({ items: [] });
  },
}));
