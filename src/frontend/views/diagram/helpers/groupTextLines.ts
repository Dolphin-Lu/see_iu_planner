import type { TextContent } from 'pdfjs-dist/types/src/display/api';
import { TEXT_COLUMN_GAP, TEXT_LINE_TOLERANCE } from '~/frontend/views/diagram/constants';

interface PositionedText {
  text: string;
  x: number;
  y: number;
  width: number;
}

interface TextRow {
  y: number;
  items: PositionedText[];
}

type PdfTextEntry = TextContent['items'][number];

function toPositionedText(entry: PdfTextEntry): PositionedText | null {
  if (!('str' in entry)) {
    return null;
  }
  const text = entry.str.trim();
  if (text === '') {
    return null;
  }
  const x = entry.transform[4];
  const y = entry.transform[5];
  return { text, x, y, width: entry.width };
}

function sortReadingOrder(left: PositionedText, right: PositionedText): number {
  if (left.y !== right.y) {
    return right.y - left.y;
  }
  return left.x - right.x;
}

function collectRows(sorted: PositionedText[]): TextRow[] {
  const rows: TextRow[] = [];
  for (const item of sorted) {
    const lastRow = rows[rows.length - 1];
    const isSameLine = lastRow !== undefined && Math.abs(lastRow.y - item.y) <= TEXT_LINE_TOLERANCE;
    if (isSameLine) {
      lastRow.items.push(item);
      continue;
    }
    rows.push({ y: item.y, items: [item] });
  }
  return rows;
}

function joinRow(row: TextRow): string {
  const ordered = [...row.items].sort((left, right) => left.x - right.x);
  let line = '';
  let previousEnd: number | null = null;
  for (const item of ordered) {
    if (previousEnd !== null) {
      const gap = item.x - previousEnd;
      line += gap > TEXT_COLUMN_GAP ? '  ' : ' ';
    }
    line += item.text;
    previousEnd = item.x + item.width;
  }
  return line;
}

// Gom các mẩu chữ của một trang thành từng dòng theo thứ tự đọc: y giảm dần (trên xuống), x tăng dần (trái sang phải).
// Hai bảng đặt cạnh nhau trên cùng dòng được ngăn bằng hai dấu cách.
export function groupTextLines(content: TextContent): string[] {
  const positioned: PositionedText[] = [];
  for (const entry of content.items) {
    const item = toPositionedText(entry);
    if (item) {
      positioned.push(item);
    }
  }
  positioned.sort(sortReadingOrder);
  const rows = collectRows(positioned);
  return rows.map(joinRow);
}
