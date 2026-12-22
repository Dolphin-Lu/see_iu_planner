import type { RequisiteKind } from '~/frontend/types/diagram';

export interface RequisiteLine {
  kind: RequisiteKind;
  text: string;
}

const LABEL_PREFIX = '^[^\\p{L}]*(?:(?:các )?(?:môn học|môn|học phần|điều kiện) )?';
const PREREQUISITE_LABEL = new RegExp(`${LABEL_PREFIX}(?:pre ?-? ?requisites?|tiên quyết)[^:]{0,20}:(.*)$`, 'iu');
const COREQUISITE_LABEL = new RegExp(`${LABEL_PREFIX}(?:co ?-? ?requisites?|(?:học )?song hành)[^:]{0,20}:(.*)$`, 'iu');
const PREREQUISITE_SENTENCE = /\bpre ?-? ?requisite course (?:of|with|for) (.*)$/i;
const COREQUISITE_SENTENCE = /\bco ?-? ?requisite course (?:of|with|for) (.*)$/i;
const EMPTY_TEXT = /^(?:none|no|n\/a|không|không có|[-–—.\s]*)$/i;

// Nhận dòng nói về tiên quyết/song hành, kể cả tiếng Việt và câu viết xuôi; trả phần chữ sau nhãn.
// "A is a prerequisite course of B" nghĩa ngược lại (B cần A) nên không nhận, tránh vẽ sai chiều.
export function readRequisiteLine(line: string): RequisiteLine | null {
  const cleaned = line.normalize('NFC').replace(/\s+/g, ' ').trim();
  const isReversed = PREREQUISITE_SENTENCE.test(cleaned);
  if (isReversed) {
    return null;
  }
  const prerequisite = cleaned.match(PREREQUISITE_LABEL);
  const corequisite = cleaned.match(COREQUISITE_LABEL) ?? cleaned.match(COREQUISITE_SENTENCE);
  const match = prerequisite ?? corequisite;
  if (!match) {
    return null;
  }
  const text = match[1].trim();
  if (EMPTY_TEXT.test(text)) {
    return null;
  }
  const kind = prerequisite ? 'prerequisites' : 'corequisites';
  return { kind, text };
}
