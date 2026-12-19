import type { Semester } from '~/frontend/types/course';
import { CEA_SEMESTERS, ET_SEMESTERS } from './data';

const SEMESTERS_BY_MAJOR: Record<string, Semester[]> = {
  CEA: CEA_SEMESTERS,
  ET: ET_SEMESTERS,
};

export function getCurriculumSemesters(major: string): Semester[] {
  const semesters = SEMESTERS_BY_MAJOR[major];
  return semesters || [];
}
