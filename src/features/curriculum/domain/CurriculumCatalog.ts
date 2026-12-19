import type { Course, Semester } from '~/types/course';
import { CEA_SEMESTERS } from '../data/cea';
import { ET_SEMESTERS } from '../data/et';
import { COURSE_DESCRIPTIONS } from '../data/courseDescriptions';
import { ELECTIVE_POOLS } from '../data/electivePools';

const FALLBACK_DESCRIPTION =
  'Môn học thuộc chương trình đào tạo chính khóa/tự chọn theo School of Electrical Engineering Student Handbook 2024.';

export class CurriculumCatalog {
  private static readonly semestersByMajor: Record<string, Semester[]> = {
    CEA: CEA_SEMESTERS,
    ET: ET_SEMESTERS,
  };

  static getSemesters(major: string): Semester[] {
    const semesters = CurriculumCatalog.semestersByMajor[major];
    return semesters || [];
  }

  static getPool(poolKey: string): Course[] {
    const pool = ELECTIVE_POOLS[poolKey];
    return pool || [];
  }

  static getDescription(code: string): string {
    const description = COURSE_DESCRIPTIONS[code];
    return description || FALLBACK_DESCRIPTION;
  }
}
