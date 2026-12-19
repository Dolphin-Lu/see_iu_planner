import type { ResolvedCourse } from '~/frontend/types/course';

export type StatusByCode = Record<string, string>;

export type StatusByMajor = Record<string, StatusByCode>;

export interface ProgressSnapshot {
  studentId: string;
  major: string;
  cohort: string;
  english: string;
  statusMap: StatusByMajor;
  electives: StatusByMajor;
}

export interface ProgressStats {
  completedCredits: number;
  remainingCredits: number;
  percent: number;
  passedCount: number;
  failedCourses: ResolvedCourse[];
  failedCredits: number;
  eligibleCount: number;
}
