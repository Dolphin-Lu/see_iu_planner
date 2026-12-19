import type { ResolvedCourse } from '~/types/course';
import type { ProgressStats } from '~/types/progress';
import type { EligibilityService } from '~/features/curriculum/domain/EligibilityService';

const REQUIRED_CREDITS = 152;

export class ProgressCalculator {
  constructor(
    private readonly courses: ResolvedCourse[],
    private readonly eligibility: EligibilityService,
  ) {}

  calculate(): ProgressStats {
    let completedCredits = 0;
    let passedCount = 0;
    let failedCredits = 0;
    let eligibleCount = 0;
    const failedCourses: ResolvedCourse[] = [];

    this.courses.forEach((course) => {
      const info = this.eligibility.getCourseStatus(course);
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
}
