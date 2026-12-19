import type { Course, CourseStatusInfo } from '~/frontend/types/course';
import { getUserStatus } from './getUserStatus';
import { isCourseTaken } from './isCourseTaken';

export function getCourseStatus(course: Course, statuses: Record<string, string>): CourseStatusInfo {
  const userStatus = getUserStatus(statuses, course.code);
  if (userStatus === 'passed') {
    return { status: 'passed', userStatus, missing: [], failedPrereqs: [] };
  }
  const prereqs = course.prereq || [];
  const missing = prereqs.filter((code) => !isCourseTaken(statuses, code));
  const failedPrereqs = prereqs.filter((code) => getUserStatus(statuses, code) === 'failed');
  if (userStatus === 'failed') {
    return { status: 'failed', userStatus, missing, failedPrereqs };
  }
  if (missing.length === 0) {
    return { status: 'eligible', userStatus, missing: [], failedPrereqs };
  }
  return { status: 'locked', userStatus, missing, failedPrereqs };
}
