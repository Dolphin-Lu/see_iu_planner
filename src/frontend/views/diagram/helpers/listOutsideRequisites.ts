import type { CurriculumCourse } from '~/shared/types/extraction';
import type { CourseRelation } from '~/frontend/types/diagram';
import { COREQUISITE_PREFIX, PREREQUISITE_PREFIX } from '~/frontend/views/diagram/constants';

// Chỉ môn KHÔNG có trong sơ đồ mới phải ghi ra chữ, vì không vẽ được đường nối tới nó.
export function listOutsideRequisites(course: CurriculumCourse, relation: CourseRelation | undefined): string[] {
  if (!relation) {
    return [];
  }
  const lines: string[] = [];
  const prerequisites = course.prerequisites.filter((code) => !relation.prerequisites.includes(code));
  if (prerequisites.length > 0) {
    lines.push(`${PREREQUISITE_PREFIX} ${prerequisites.join(', ')}`);
  }
  const corequisites = course.corequisites.filter((code) => !relation.corequisites.includes(code));
  if (corequisites.length > 0) {
    lines.push(`${COREQUISITE_PREFIX} ${corequisites.join(', ')}`);
  }
  return lines;
}
