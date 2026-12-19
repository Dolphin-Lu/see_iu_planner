import type { ResolvedCourse, Semester } from '~/frontend/types/course';
import { resolveCourse } from './resolveCourse';

export function resolveSemester(semester: Semester, major: string, selections: Record<string, string>): ResolvedCourse[] {
  return semester.courses.map((course) => resolveCourse(course, major, selections));
}
