import type { Memo } from '../types/memo';

const CSV_HEADER = ['content', 'created_at', 'updated_at', 'due_date', 'checked'];

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  let i = 0;
  const len = text.length;

  while (i < len) {
    const char = text[i];
    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i++;
        continue;
      }
      field += char;
      i++;
      continue;
    }
    if (char === '"') {
      inQuotes = true;
      i++;
      continue;
    }
    if (char === ',') {
      row.push(field);
      field = '';
      i++;
      continue;
    }
    if (char === '\r') {
      i++;
      continue;
    }
    if (char === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i++;
      continue;
    }
    field += char;
    i++;
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function escapeField(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function serializeCsv(rows: string[][]): string {
  return rows.map((row) => row.map(escapeField).join(',')).join('\r\n');
}

export function serializeMemosToCsv(memos: Memo[]): string {
  const rows = [
    CSV_HEADER,
    ...memos.map((m) => [m.content, m.createdAt, m.updatedAt, m.dueDate, m.checked ? '1' : '0']),
  ];
  return serializeCsv(rows);
}

export type ParsedCsvMemo = {
  content: string;
  createdAt: string;
  updatedAt: string;
  dueDate: string;
  checked: boolean;
};

export function parseMemosFromCsv(text: string, hasHeader: boolean): ParsedCsvMemo[] {
  const rows = parseCsv(text).filter((r) => !(r.length === 1 && r[0].trim() === ''));
  if (rows.length === 0) return [];

  let dataRows = rows;
  let colIndex = { content: 0, createdAt: 1, updatedAt: 2, dueDate: 3, checked: 4 };

  if (hasHeader) {
    const header = rows[0].map((h) => h.trim().toLowerCase());
    dataRows = rows.slice(1);
    if (header.includes('content')) {
      const idx = (name: string) => header.indexOf(name);
      colIndex = {
        content: idx('content'),
        createdAt: idx('created_at'),
        updatedAt: idx('updated_at'),
        dueDate: idx('due_date'),
        checked: idx('checked'),
      };
    }
  }

  const now = new Date().toISOString();
  return dataRows
    .map((cols) => {
      const content = colIndex.content >= 0 ? (cols[colIndex.content] ?? '') : '';
      const createdAt = (colIndex.createdAt >= 0 ? cols[colIndex.createdAt] : undefined) || now;
      const updatedAt = (colIndex.updatedAt >= 0 ? cols[colIndex.updatedAt] : undefined) || createdAt;
      const dueDate = (colIndex.dueDate >= 0 ? cols[colIndex.dueDate] : undefined) || createdAt;
      const checkedRaw = colIndex.checked >= 0 ? cols[colIndex.checked] : '0';
      return { content, createdAt, updatedAt, dueDate, checked: (checkedRaw ?? '0').trim() === '1' };
    })
    .filter((m) => m.content.trim().length > 0);
}
