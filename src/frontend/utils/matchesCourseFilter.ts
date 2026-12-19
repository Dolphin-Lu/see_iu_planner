import type { CourseStatus, CourseStatusFilter, ResolvedCourse } from '~/frontend/types/course';

export function matchesCourseFilter(course: ResolvedCourse, status: CourseStatus, filter: CourseStatusFilter, rawQuery: string): boolean {
  if (filter !== 'all' && status !== filter) return false;
  const trimmed = rawQuery.trim();
  const query = trimmed.toLowerCase();
  if (!query) return true;
  const codeText = course.code.toLowerCase();
  const nameText = course.name.toLowerCase();
  const slotText = (course.slotName || '').toLowerCase();
  if (codeText.includes(query)) return true;
  if (nameText.includes(query)) return true;
  return slotText.includes(query);
}
