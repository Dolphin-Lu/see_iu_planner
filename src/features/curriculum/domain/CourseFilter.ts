import type { CourseStatus, CourseStatusFilter, ResolvedCourse } from '~/types/course';

export class CourseFilter {
  constructor(
    private readonly filter: CourseStatusFilter,
    private readonly rawQuery: string,
  ) {}

  private getQuery(): string {
    const trimmed = this.rawQuery.trim();
    return trimmed.toLowerCase();
  }

  matches(course: ResolvedCourse, status: CourseStatus): boolean {
    if (this.filter !== 'all' && status !== this.filter) return false;
    const query = this.getQuery();
    if (!query) return true;
    const codeText = course.code.toLowerCase();
    const nameText = course.name.toLowerCase();
    const slotText = (course.slotName || '').toLowerCase();
    if (codeText.includes(query)) return true;
    if (nameText.includes(query)) return true;
    return slotText.includes(query);
  }
}
