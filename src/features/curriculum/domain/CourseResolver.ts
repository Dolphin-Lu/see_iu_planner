import type { Course, ResolvedCourse, Semester } from '~/types/course';
import { CurriculumCatalog } from './CurriculumCatalog';

const GENERAL_SLOT_CODE = 'XX---IU';

export class CourseResolver {
  constructor(
    private readonly major: string,
    private readonly selections: Record<string, string>,
  ) {}

  static isElectiveSlot(code: string): boolean {
    if (code === GENERAL_SLOT_CODE) return true;
    if (code.startsWith('EEAC-E')) return true;
    return code.startsWith('EE-E');
  }

  static isGeneralSlot(slotCode: string): boolean {
    return slotCode === GENERAL_SLOT_CODE;
  }

  getPool(slotCode: string): Course[] {
    if (CourseResolver.isGeneralSlot(slotCode)) return CurriculumCatalog.getPool('GENERAL');
    return CurriculumCatalog.getPool(this.major);
  }

  getSelection(slotCode: string): string {
    const selected = this.selections[slotCode];
    return selected || '';
  }

  resolve(course: Course): ResolvedCourse {
    if (!CourseResolver.isElectiveSlot(course.code)) return course;
    const slotInfo = { isSlot: true, slotCode: course.code, slotName: course.name };
    const selectedCode = this.getSelection(course.code);
    if (!selectedCode) return { ...course, ...slotInfo };
    const pool = this.getPool(course.code);
    const found = pool.find((item) => item.code === selectedCode);
    if (!found) return { ...course, ...slotInfo };
    return { ...found, ...slotInfo };
  }

  resolveSemester(semester: Semester): ResolvedCourse[] {
    return semester.courses.map((course) => this.resolve(course));
  }

  flatten(semesters: Semester[]): ResolvedCourse[] {
    const list: ResolvedCourse[] = [];
    semesters.forEach((semester) => {
      semester.courses.forEach((course) => {
        const resolved = this.resolve(course);
        list.push({ ...resolved, semester: semester.semester });
      });
    });
    return list;
  }
}
