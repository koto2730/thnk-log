import React from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import ImportForm from './components/ImportForm';
import { parseLegacyCsv } from '../utils/legacyCsv';
import { insertMemosBulk } from '../db/memos';

export default function ImportLegacyScreen() {
  const db = useSQLiteContext();

  const handleImport = async (text: string, skipHeader: boolean) => {
    const parsed = parseLegacyCsv(text, skipHeader);
    await insertMemosBulk(
      db,
      parsed.map((m) => ({ content: m.content, createdAt: m.date, dueDate: m.dueDate, checked: m.checked }))
    );
    return parsed.length;
  };

  return <ImportForm onImport={handleImport} />;
}
