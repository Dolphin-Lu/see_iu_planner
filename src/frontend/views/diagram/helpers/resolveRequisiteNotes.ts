import type { CurriculumCourse } from '~/shared/types/extraction';
import type { RequisiteEntry, RequisiteKind, RequisiteMap, RequisiteNote } from '~/frontend/types/diagram';
import { findCodesByName } from './findCodesByName';

export interface ResolvedRequisites {
  map: RequisiteMap;
  warnings: string[];
}

const KIND_LABELS: Record<RequisiteKind, string> = {
  prerequisites: 'tiên quyết',
  corequisites: 'song hành',
};

function describeNote(code: string, note: RequisiteNote): string {
  const label = KIND_LABELS[note.kind];
  return `File ghi ${label} của ${code} là "${note.text}", máy chưa khớp được với môn nào, bạn tự điền nếu cần.`;
}

// Đổi các dòng chỉ ghi tên môn thành mã, dựa vào tên môn trong sơ đồ vừa đọc. Dòng không khớp thành câu nhắc.
export function resolveRequisiteNotes(map: RequisiteMap, courses: CurriculumCourse[]): ResolvedRequisites {
  const resolved: RequisiteMap = { ...map };
  const warnings = new Set<string>();
  courses.forEach((course) => {
    const entry = map[course.code];
    if (!entry || entry.notes.length === 0) {
      return;
    }
    const next: RequisiteEntry = { ...entry, notes: [] };
    entry.notes.forEach((note) => {
      const codes = findCodesByName(note.text, courses);
      if (!codes) {
        warnings.add(describeNote(course.code, note));
        return;
      }
      const merged = new Set([...next[note.kind], ...codes]);
      next[note.kind] = [...merged];
    });
    resolved[course.code] = next;
  });
  return { map: resolved, warnings: [...warnings] };
}
