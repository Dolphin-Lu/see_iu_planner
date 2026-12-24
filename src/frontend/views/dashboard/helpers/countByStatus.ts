import type { CourseStatusFilter, ResolvedCourse } from '~/frontend/types/course';
import { getCourseStatus } from '~/frontend/utils';

export type StatusCounts = Record<CourseStatusFilter, number>;

// Số hiện trên mỗi nút lọc, đúng bằng số môn sẽ hiện khi bấm nút đó.
export function countByStatus(courses: ResolvedCourse[], statuses: Record<string, string>): StatusCounts {
  const counts: StatusCounts = { all: courses.length, passed: 0, failed: 0, eligible: 0, locked: 0 };
  courses.forEach((course) => {
    const info = getCourseStatus(course, statuses);
    counts[info.status] += 1;
  });
  return counts;
}
