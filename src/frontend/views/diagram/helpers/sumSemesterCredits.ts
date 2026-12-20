import type { CurriculumCourse } from '~/shared/types/extraction';

export function sumSemesterCredits(courses: CurriculumCourse[]): number {
  let total = 0;
  courses.forEach((course) => {
    total += course.credits;
  });
  return total;
}
