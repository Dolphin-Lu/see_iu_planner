import type { RequisiteEntry, RequisiteMap } from '~/frontend/types/diagram';
import { extractCourseCodes } from './extractCourseCodes';
import { readRequisiteLine } from './readRequisiteLine';
import type { RequisiteLine } from './readRequisiteLine';

// Tiêu đề mục: bắt đầu bằng mã môn và có số tín chỉ (kể cả dạng gộp "EN011IU & EN012IU 4 credits").
function readTitleCodes(line: string): string[] {
  const compact = line.replace(/\s/g, '').normalize('NFC');
  const startsWithCode = /^[A-Z]{2,5}\d{3}/.test(compact);
  if (!startsWithCode || !/credit|tínchỉ|\dtc/i.test(compact)) {
    return [];
  }
  return extractCourseCodes(compact);
}

// Dòng nối tiếp: handbook ghi môn thứ hai ở dòng dưới, dạng "EE057IU (Programming for Engineers)".
function isContinuationLine(line: string): boolean {
  const compact = line.replace(/\s/g, '');
  return /^[A-Z]{2,5}\d{3,5}(?:IU)?\(/.test(compact);
}

function readContinuation(line: string, previous: RequisiteLine | null): RequisiteLine | null {
  if (!previous || !isContinuationLine(line)) {
    return null;
  }
  return { kind: previous.kind, text: line };
}

function addRequisite(entry: RequisiteEntry, code: string, found: RequisiteLine): void {
  const others = extractCourseCodes(found.text).filter((other) => other !== code);
  if (others.length > 0) {
    const merged = new Set([...entry[found.kind], ...others]);
    entry[found.kind] = [...merged];
    return;
  }
  entry.notes.push(found);
}

// Gán dòng tiên quyết/song hành cho mã môn của tiêu đề mục gần nhất phía trên.
// Dòng không có mã thì giữ nguyên chữ, dò theo tên môn sau khi đã có sơ đồ.
export function parseRequisites(lines: string[]): RequisiteMap {
  const map: RequisiteMap = {};
  let titleCodes: string[] = [];
  let previous: RequisiteLine | null = null;
  lines.forEach((line) => {
    const nextTitle = readTitleCodes(line);
    if (nextTitle.length > 0) {
      titleCodes = nextTitle;
      previous = null;
      return;
    }
    const found: RequisiteLine | null = readRequisiteLine(line) ?? readContinuation(line, previous);
    previous = found;
    if (!found) {
      return;
    }
    titleCodes.forEach((code) => {
      map[code] = map[code] ?? { prerequisites: [], corequisites: [], notes: [] };
      addRequisite(map[code], code, found);
    });
  });
  return map;
}
