import type { SQLiteDatabase } from 'expo-sqlite';
import * as Crypto from 'expo-crypto';

export const DATABASE_NAME = 'thnklog.db';

export async function migrateDbIfNeeded(db: SQLiteDatabase) {
  const result = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentDbVersion = result?.user_version ?? 0;

  if (currentDbVersion === 0) {
    await db.execAsync('PRAGMA journal_mode = WAL;');

    // Table creation, the seed row, and the version bump must land together —
    // otherwise an interrupted first run (e.g. the app gets killed right after
    // install) can leave user_version at 1 with the table empty, permanently
    // skipping the seed insert on every later launch.
    await db.withTransactionAsync(async () => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS memos (
          id TEXT PRIMARY KEY NOT NULL,
          content TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          due_date TEXT NOT NULL,
          checked INTEGER NOT NULL DEFAULT 0
        );
        CREATE INDEX IF NOT EXISTS idx_memos_checked_due_date ON memos (checked, due_date);
        CREATE INDEX IF NOT EXISTS idx_memos_updated_at ON memos (updated_at);
      `);

      const now = new Date().toISOString();
      await db.runAsync(
        'INSERT INTO memos (id, content, created_at, updated_at, due_date, checked) VALUES (?, ?, ?, ?, ?, 0)',
        Crypto.randomUUID(),
        '右下の+からメモを追加しましょう',
        now,
        now,
        now
      );

      await db.execAsync('PRAGMA user_version = 1');
    });
  }
}
