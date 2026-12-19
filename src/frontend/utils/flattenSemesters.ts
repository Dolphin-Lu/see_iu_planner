import type { ResolvedCourse, Semester } from '~/frontend/types/course';
import { resolveCourse } from './resolveCourse';

export function flattenSemesters(semesters: Semester[], major: string, selections: Record<string, string>): ResolvedCourse[] {
  const list: ResolvedCourse[] = [];
  semesters.forEach((semester) => {
    semester.courses.forEach((course) => {
      const resolved = resolveCourse(course, major, selections);
      list.push({ ...resolved, semester: semester.semester });
    });
  });
  return list;
}
