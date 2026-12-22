import type { CurriculumCourse, ExtractionData } from '~/shared/types/extraction';
import type { RequisiteMap } from '~/frontend/types/diagram';
import { resolveRequisiteNotes } from './resolveRequisiteNotes';

function listKnownOthers(others: string[], code: string, knownCodes: Set<string>): string[] {
  return others.filter((other) => other !== code && knownCodes.has(other));
}

// Song hành hai chiều: A ghi B thì B cũng có A.
function buildCorequisitePairs(map: RequisiteMap, knownCodes: Set<string>): Record<string, Set<string>> {
  const pairs: Record<string, Set<string>> = {};
  knownCodes.forEach((code) => {
    const others = listKnownOthers(map[code]?.corequisites ?? [], code, knownCodes);
    others.forEach((other) => {
      pairs[code] = pairs[code] ?? new Set();
      pairs[code].add(other);
      pairs[other] = pairs[other] ?? new Set();
      pairs[other].add(code);
    });
  });
  return pairs;
}

function fillCourse(course: CurriculumCourse, map: RequisiteMap, pairs: Record<string, Set<string>>, knownCodes: Set<string>): CurriculumCourse {
  let { prerequisites, corequisites } = course;
  if (prerequisites.length === 0) {
    prerequisites = listKnownOthers(map[course.code]?.prerequisites ?? [], course.code, knownCodes);
  }
  if (corequisites.length === 0) {
    corequisites = [...(pairs[course.code] ?? [])];
  }
  return { ...course, prerequisites, corequisites };
}

// File ghi một môn vừa là tiên quyết vừa là song hành: học cùng kỳ nên hiện song hành và nhắc người dùng soát.
function listConflicts(before: CurriculumCourse, after: CurriculumCourse): string[] {
  const added = after.prerequisites.filter((code) => !before.prerequisites.includes(code));
  return added.filter((code) => after.corequisites.includes(code));
}

// Ghép quan hệ nhặt từ PDF vào sơ đồ đã đọc: chỉ điền vào môn đang trống, chỉ với mã có trong sơ đồ.
export function mergeRequisites(data: ExtractionData, map: RequisiteMap): ExtractionData {
  const curriculum = data.curriculum;
  if (!curriculum) {
    return data;
  }
  const courses = curriculum.semesters.flatMap((semester) => semester.courses);
  const codes = courses.map((course) => course.code).filter((code) => code !== '');
  const knownCodes = new Set(codes);
  const resolved = resolveRequisiteNotes(map, courses);
  const pairs = buildCorequisitePairs(resolved.map, knownCodes);
  const conflictWarnings: string[] = [];
  const semesters = curriculum.semesters.map((semester) => {
    const filled = semester.courses.map((course) => {
      const next = fillCourse(course, resolved.map, pairs, knownCodes);
      const conflicts = listConflicts(course, next);
      if (conflicts.length === 0) {
        return next;
      }
      conflictWarnings.push(`File ghi ${conflicts.join(', ')} vừa là tiên quyết vừa là song hành của ${course.code}, đang để là song hành.`);
      const prerequisites = next.prerequisites.filter((code) => !conflicts.includes(code));
      return { ...next, prerequisites };
    });
    return { ...semester, courses: filled };
  });
  const warnings = [...data.warnings, ...resolved.warnings, ...conflictWarnings];
  return { ...data, warnings, curriculum: { ...curriculum, semesters } };
}
