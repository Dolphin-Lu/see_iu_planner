import { COURSE_CODE_PATTERN } from '~/shared/constants/courseCode';

export function isValidCourseCode(code: string): boolean {
  return COURSE_CODE_PATTERN.test(code);
}
