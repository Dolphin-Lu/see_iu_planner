import { REQUIRED_CREDITS } from '~/frontend/constants';
import type { ResolvedCourse } from '~/frontend/types/course';
import type { ProgressStats } from '~/frontend/types/progress';
import { getCourseStatus } from './getCourseStatus';

export function calculateProgress(courses: ResolvedCourse[], statuses: Record<string, string>): ProgressStats {
  let completedCredits = 0;
  let passedCount = 0;
  let failedCredits = 0;
  let eligibleCount = 0;
  const failedCourses: ResolvedCourse[] = [];

  courses.forEach((course) => {
    const info = getCourseStatus(course, statuses);
    if (info.status === 'passed') {
      passedCount++;
      if (!course.nonCredit) completedCredits += course.credits;
    } else if (info.status === 'failed') {
      failedCourses.push(course);
      if (!course.nonCredit) failedCredits += course.credits;
    } else if (info.status === 'eligible' && !course.nonCredit) {
      eligibleCount++;
    }
  });

  const remainingCredits = Math.max(0, REQUIRED_CREDITS - completedCredits);
  const ratio = completedCredits / REQUIRED_CREDITS;
  const percent = Math.min(100, Math.round(ratio * 100));
  return { completedCredits, remainingCredits, percent, passedCount, failedCourses, failedCredits, eligibleCount };
}
