import { YEAR_ONE_SEMESTER_COUNT } from '~/frontend/constants';
import type { Semester } from '~/frontend/types/course';

export function getYearOneCodes(semesters: Semester[]): string[] {
  const yearOneSemesters = semesters.slice(0, YEAR_ONE_SEMESTER_COUNT);
  const codes: string[] = [];
  yearOneSemesters.forEach((semester) => {
    semester.courses.forEach((course) => codes.push(course.code));
  });
  return codes;
}
