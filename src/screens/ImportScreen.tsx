import React from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import ImportForm from './components/ImportForm';
import { parseMemosFromCsv } from '../utils/csv';
import { insertMemosBulk } from '../db/memos';

export default function ImportScreen() {
  const db = useSQLiteContext();

  const handleImport = async (text: string, skipHeader: boolean) => {
    const parsed = parseMemosFromCsv(text, skipHeader);
    await insertMemosBulk(db, parsed);
    return parsed.length;
  };

  return <ImportForm onImport={handleImport} />;
}
