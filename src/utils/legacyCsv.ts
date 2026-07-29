import { parseCompactDate } from './date';

export type ParsedLegacyMemo = {
  content: string;
  date: string;
  checked: boolean;
  dueDate: string;
};

// Old ThinkingMemo app's own export format (not RFC4180): lines separated by real
// newlines, columns separated by real commas, column order content/date/checked/duedate.
// Newlines inside the content are escaped as the two characters `\n`, and commas inside
// the content are escaped as the two characters `\t`, so splitting on literal "," is safe.
function parseLegacyCsvLine(line: string): ParsedLegacyMemo | null {
  const parts = line.split(',');
  if (parts.length < 4) return null;

  const rawDueDate = parts[parts.length - 1];
  const rawChecked = parts[parts.length - 2];
  const rawDate = parts[parts.length - 3];
  const rawContent = parts.slice(0, parts.length - 3).join(',');

  const content = rawContent.replace(/\\n/g, '\n').replace(/\\t/g, ',');
  const now = new Date().toISOString();
  const date = parseCompactDate(rawDate) ?? now;
  const dueDate = parseCompactDate(rawDueDate) ?? date;

  return { content, date, checked: rawChecked.trim() === '1', dueDate };
}

export function parseLegacyCsv(text: string, skipHeader: boolean): ParsedLegacyMemo[] {
  const lines = text
    .split('\n')
    .map((l) => l.replace(/\r$/, ''))
    .filter((l) => l.length > 0);
  const dataLines = skipHeader ? lines.slice(1) : lines;
  return dataLines
    .map(parseLegacyCsvLine)
    .filter((m): m is ParsedLegacyMemo => m !== null && m.content.trim().length > 0);
}
