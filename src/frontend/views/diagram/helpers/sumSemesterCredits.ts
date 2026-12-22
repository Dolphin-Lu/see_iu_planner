import type { CurriculumCourse } from '~/shared/types/extraction';
import { readGroupPickCount } from './readGroupPickCount';

// Nhóm "Chọn N trong M môn" chỉ tính tín chỉ của N môn.
export function sumSemesterCredits(courses: CurriculumCourse[]): number {
  let total = 0;
  const countedByGroup: Record<string, number> = {};
  courses.forEach((course) => {
    const group = course.electiveGroup;
    if (!group) {
      total += course.credits;
      return;
    }
    const counted = countedByGroup[group] ?? 0;
    if (counted >= readGroupPickCount(group)) {
      return;
    }
    countedByGroup[group] = counted + 1;
    total += course.credits;
  });
  return total;
}
