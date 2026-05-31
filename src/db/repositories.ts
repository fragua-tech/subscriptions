import { getDb } from './client';
import type { Subscription, AppSettings } from '@/domain/types';

type Row = {
  id: string;
  name: string;
  color: string;
  price: number;
  currency: string;
  startDate: string;
  billingCycle: string;
  customCycleDays: number | null;
  notes: string | null;
  category: string | null;
  active: number;
  createdAt: string;
  updatedAt: string;
};

function rowToSub(r: Row): Subscription {
  return {
    id: r.id,
    name: r.name,
    color: r.color,
    price: r.price,
    currency: r.currency,
    startDate: r.startDate,
    billingCycle: r.billingCycle as Subscription['billingCycle'],
    customCycleDays: r.customCycleDays ?? undefined,
    notes: r.notes ?? undefined,
    category: r.category ?? undefined,
    active: !!r.active,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

export const subscriptionsRepo = {
  async list(): Promise<Subscription[]> {
    const db = getDb();
    const rows = await db.getAllAsync<Row>('SELECT * FROM subscriptions ORDER BY name COLLATE NOCASE');
    return rows.map(rowToSub);
  },
  async get(id: string): Promise<Subscription | null> {
    const db = getDb();
    const r = await db.getFirstAsync<Row>('SELECT * FROM subscriptions WHERE id = ?', id);
    return r ? rowToSub(r) : null;
  },
  async upsert(s: Subscription): Promise<void> {
    const db = getDb();
    await db.runAsync(
      `INSERT INTO subscriptions (id,name,color,price,currency,startDate,billingCycle,customCycleDays,notes,category,active,createdAt,updatedAt)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
       ON CONFLICT(id) DO UPDATE SET
         name=excluded.name, color=excluded.color, price=excluded.price,
         currency=excluded.currency, startDate=excluded.startDate,
         billingCycle=excluded.billingCycle, customCycleDays=excluded.customCycleDays,
         notes=excluded.notes, category=excluded.category, active=excluded.active,
         updatedAt=excluded.updatedAt`,
      s.id,
      s.name,
      s.color,
      s.price,
      s.currency,
      s.startDate,
      s.billingCycle,
      s.customCycleDays ?? null,
      s.notes ?? null,
      s.category ?? null,
      s.active ? 1 : 0,
      s.createdAt,
      s.updatedAt
    );
  },
  async remove(id: string): Promise<void> {
    const db = getDb();
    await db.runAsync('DELETE FROM subscriptions WHERE id = ?', id);
  },
  async clear(): Promise<void> {
    const db = getDb();
    await db.runAsync('DELETE FROM subscriptions');
  },
  async replaceAll(subs: Subscription[]): Promise<void> {
    const db = getDb();
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM subscriptions');
      for (const s of subs) {
        await db.runAsync(
          `INSERT INTO subscriptions (id,name,color,price,currency,startDate,billingCycle,customCycleDays,notes,category,active,createdAt,updatedAt)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
          s.id, s.name, s.color, s.price, s.currency, s.startDate, s.billingCycle,
          s.customCycleDays ?? null, s.notes ?? null, s.category ?? null,
          s.active ? 1 : 0, s.createdAt, s.updatedAt
        );
      }
    });
  },
};

export const settingsRepo = {
  async getAll(): Promise<Partial<AppSettings>> {
    const db = getDb();
    const rows = await db.getAllAsync<{ key: string; value: string }>('SELECT key, value FROM settings');
    const out: Record<string, unknown> = {};
    for (const r of rows) {
      try { out[r.key] = JSON.parse(r.value); } catch { out[r.key] = r.value; }
    }
    return out as Partial<AppSettings>;
  },
  async set<K extends keyof AppSettings>(key: K, value: AppSettings[K]): Promise<void> {
    const db = getDb();
    await db.runAsync(
      'INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',
      key,
      JSON.stringify(value)
    );
  },
};
