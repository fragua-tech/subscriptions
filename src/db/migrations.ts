import type * as SQLite from 'expo-sqlite';

interface Migration {
  version: number;
  up: string;
}

const migrations: Migration[] = [
  {
    version: 1,
    up: `
      CREATE TABLE IF NOT EXISTS subscriptions (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        color TEXT NOT NULL,
        price REAL NOT NULL,
        currency TEXT NOT NULL,
        startDate TEXT NOT NULL,
        billingCycle TEXT NOT NULL,
        customCycleDays INTEGER,
        notes TEXT,
        category TEXT,
        active INTEGER NOT NULL DEFAULT 1,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_subs_active ON subscriptions(active);
      CREATE INDEX IF NOT EXISTS idx_subs_category ON subscriptions(category);
    `,
  },
];

export async function runMigrations(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS _migrations (
      version INTEGER PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  const row = await db.getFirstAsync<{ v: number | null }>(
    'SELECT MAX(version) as v FROM _migrations'
  );
  const current = row?.v ?? 0;
  for (const m of migrations) {
    if (m.version > current) {
      await db.execAsync(m.up);
      await db.runAsync('INSERT INTO _migrations (version) VALUES (?)', m.version);
    }
  }
}
