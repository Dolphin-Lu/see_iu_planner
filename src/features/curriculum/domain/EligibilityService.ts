import type { Course, CourseStatusInfo } from '~/types/course';

export class EligibilityService {
  constructor(private readonly userStatuses: Record<string, string>) {}

  getUserStatus(code: string): string {
    const saved = this.userStatuses[code];
    return saved || 'none';
  }

  isTaken(code: string): boolean {
    const userStatus = this.getUserStatus(code);
    if (userStatus === 'passed') return true;
    return userStatus === 'failed';
  }

  getCourseStatus(course: Course): CourseStatusInfo {
    const userStatus = this.getUserStatus(course.code);
    if (userStatus === 'passed') {
      return { status: 'passed', userStatus, missing: [], failedPrereqs: [] };
    }
    const prereqs = course.prereq || [];
    const missing = prereqs.filter((code) => !this.isTaken(code));
    const failedPrereqs = prereqs.filter((code) => this.getUserStatus(code) === 'failed');
    if (userStatus === 'failed') {
      return { status: 'failed', userStatus, missing, failedPrereqs };
    }
    if (missing.length === 0) {
      return { status: 'eligible', userStatus, missing: [], failedPrereqs };
    }
    return { status: 'locked', userStatus, missing, failedPrereqs };
  }
}
