import type { SQLiteDatabase } from 'expo-sqlite';
import * as Crypto from 'expo-crypto';
import type { Memo, SortOrder } from '../types/memo';

export const PAGE_SIZE = 100;

type MemoRow = {
  id: string;
  content: string;
  created_at: string;
  updated_at: string;
  due_date: string;
  checked: number;
};

function rowToMemo(row: MemoRow): Memo {
  return {
    id: row.id,
    content: row.content,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    dueDate: row.due_date,
    checked: row.checked === 1,
  };
}

function orderClause(dueDateOrder: SortOrder) {
  const due = dueDateOrder === 'asc' ? 'ASC' : 'DESC';
  return `ORDER BY checked ASC, due_date ${due}, updated_at DESC`;
}

export async function fetchMemos(
  db: SQLiteDatabase,
  {
    searchText,
    dueDateOrder,
    offset,
    limit = PAGE_SIZE,
  }: { searchText: string; dueDateOrder: SortOrder; offset: number; limit?: number }
): Promise<Memo[]> {
  const trimmed = searchText.trim();
  const rows = trimmed
    ? await db.getAllAsync<MemoRow>(
        `SELECT * FROM memos WHERE content LIKE ? COLLATE NOCASE ${orderClause(dueDateOrder)} LIMIT ? OFFSET ?`,
        `%${trimmed}%`,
        limit,
        offset
      )
    : await db.getAllAsync<MemoRow>(
        `SELECT * FROM memos ${orderClause(dueDateOrder)} LIMIT ? OFFSET ?`,
        limit,
        offset
      );
  return rows.map(rowToMemo);
}

export async function countMemos(db: SQLiteDatabase): Promise<number> {
  const row = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM memos');
  return row?.count ?? 0;
}

export async function upsertMemo(
  db: SQLiteDatabase,
  memo: { id?: string; content: string; dueDate: string; checked?: boolean; createdAt?: string }
): Promise<string> {
  const now = new Date().toISOString();
  if (memo.id) {
    await db.runAsync(
      `INSERT INTO memos (id, content, created_at, updated_at, due_date, checked)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         content = excluded.content,
         updated_at = excluded.updated_at,
         due_date = excluded.due_date,
         checked = excluded.checked`,
      memo.id,
      memo.content,
      memo.createdAt ?? now,
      now,
      memo.dueDate,
      memo.checked ? 1 : 0
    );
    return memo.id;
  }

  const id = Crypto.randomUUID();
  await db.runAsync(
    'INSERT INTO memos (id, content, created_at, updated_at, due_date, checked) VALUES (?, ?, ?, ?, ?, ?)',
    id,
    memo.content,
    now,
    now,
    memo.dueDate,
    memo.checked ? 1 : 0
  );
  return id;
}

export async function setMemoChecked(db: SQLiteDatabase, id: string, checked: boolean) {
  await db.runAsync('UPDATE memos SET checked = ?, updated_at = ? WHERE id = ?', checked ? 1 : 0, new Date().toISOString(), id);
}

export async function deleteMemo(db: SQLiteDatabase, id: string) {
  await db.runAsync('DELETE FROM memos WHERE id = ?', id);
}

export async function getMemo(db: SQLiteDatabase, id: string): Promise<Memo | null> {
  const row = await db.getFirstAsync<MemoRow>('SELECT * FROM memos WHERE id = ?', id);
  return row ? rowToMemo(row) : null;
}

export async function fetchAllMemos(db: SQLiteDatabase): Promise<Memo[]> {
  const rows = await db.getAllAsync<MemoRow>('SELECT * FROM memos ORDER BY updated_at DESC');
  return rows.map(rowToMemo);
}

export async function vacuumDb(db: SQLiteDatabase) {
  await db.execAsync('VACUUM');
}

export async function insertMemosBulk(
  db: SQLiteDatabase,
  memos: { content: string; createdAt: string; dueDate: string; checked: boolean }[]
) {
  await db.withTransactionAsync(async () => {
    for (const memo of memos) {
      const id = Crypto.randomUUID();
      await db.runAsync(
        'INSERT INTO memos (id, content, created_at, updated_at, due_date, checked) VALUES (?, ?, ?, ?, ?, ?)',
        id,
        memo.content,
        memo.createdAt,
        memo.createdAt,
        memo.dueDate,
        memo.checked ? 1 : 0
      );
    }
  });
}
