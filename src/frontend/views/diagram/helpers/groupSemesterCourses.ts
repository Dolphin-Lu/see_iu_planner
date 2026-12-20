import type { CurriculumCourse } from '~/shared/types/extraction';
import type { SemesterItem } from '~/frontend/types/diagram';

// Cac mon cung electiveGroup gom thanh mot khung, giu thu tu xuat hien dau tien.
export function groupSemesterCourses(courses: CurriculumCourse[]): SemesterItem[] {
  const items: SemesterItem[] = [];
  const groupPositions: Record<string, number> = {};
  courses.forEach((course, courseIndex) => {
    const label = course.electiveGroup;
    if (!label) {
      items.push({ type: 'single', courseIndex });
      return;
    }
    const position = groupPositions[label];
    if (position === undefined) {
      groupPositions[label] = items.length;
      items.push({ type: 'group', label, courseIndexes: [courseIndex] });
      return;
    }
    const existing = items[position];
    if (existing.type === 'group') {
      existing.courseIndexes.push(courseIndex);
    }
  });
  return items;
}
