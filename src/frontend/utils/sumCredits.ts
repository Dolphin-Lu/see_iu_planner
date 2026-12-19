import type { ResolvedCourse } from '~/frontend/types/course';

export function sumCredits(courses: ResolvedCourse[]): number {
  let total = 0;
  courses.forEach((course) => {
    if (!course.nonCredit) total += course.credits;
  });
  return total;
}
