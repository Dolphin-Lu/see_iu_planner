import type { CurriculumCourse } from '~/shared/types/extraction';
import type { CourseRelation } from '~/frontend/types/diagram';
import { COREQUISITE_PREFIX, PREREQUISITE_PREFIX, PREVIOUS_PREFIX } from '~/frontend/views/diagram/constants';

function mergeCodes(first: string[], second: string[]): string[] {
  return [...new Set([...first, ...second])];
}

// Chữ hiện khi rê chuột vào ô: môn cần học trước và môn song hành.
export function describeRequisites(course: CurriculumCourse, relation: CourseRelation | undefined): string[] {
  if (!relation) {
    return [];
  }
  const lines: string[] = [];
  const prerequisites = mergeCodes(relation.prerequisites, course.prerequisites);
  if (prerequisites.length > 0) {
    lines.push(`${PREREQUISITE_PREFIX}: ${prerequisites.join(', ')}`);
  }
  if (relation.previousCourses.length > 0) {
    lines.push(`${PREVIOUS_PREFIX}: ${relation.previousCourses.join(', ')}`);
  }
  const corequisites = mergeCodes(relation.corequisites, course.corequisites);
  if (corequisites.length > 0) {
    lines.push(`${COREQUISITE_PREFIX}: ${corequisites.join(', ')}`);
  }
  return lines;
}
