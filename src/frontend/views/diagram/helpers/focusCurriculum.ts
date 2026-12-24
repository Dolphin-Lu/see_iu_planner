import type { CurriculumData } from '~/shared/types/extraction';
import type { CourseRelations } from '~/frontend/types/diagram';

// Đi ngược từ môn đang tìm: môn cần trước, rồi môn cần trước của môn đó... tới gốc.
function collectAncestors(relations: CourseRelations, code: string, found: Set<string>): void {
  const relation = relations[code];
  if (!relation || found.has(code)) {
    return;
  }
  found.add(code);
  const sources = [...relation.prerequisites, ...relation.previousCourses];
  sources.forEach((source) => collectAncestors(relations, source, found));
}

// Chỉ giữ môn đang tìm, cả chuỗi môn phải học trước nó và môn song hành của nó.
export function focusCurriculum(curriculum: CurriculumData, relations: CourseRelations, code: string): CurriculumData {
  const kept = new Set<string>();
  collectAncestors(relations, code, kept);
  relations[code].corequisites.forEach((other) => kept.add(other));
  const trimmed = curriculum.semesters.map((semester) => ({
    ...semester,
    courses: semester.courses.filter((course) => kept.has(course.code)),
  }));
  const semesters = trimmed.filter((semester) => semester.courses.length > 0);
  return { ...curriculum, semesters };
}
