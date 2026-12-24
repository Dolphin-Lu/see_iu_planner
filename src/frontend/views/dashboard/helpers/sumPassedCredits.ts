import type { ResolvedCourse } from '~/frontend/types/course';
import { getCourseStatus, sumCredits } from '~/frontend/utils';

export function sumPassedCredits(courses: ResolvedCourse[], statuses: Record<string, string>): number {
  const passed = courses.filter((course) => getCourseStatus(course, statuses).status === 'passed');
  return sumCredits(passed);
}
