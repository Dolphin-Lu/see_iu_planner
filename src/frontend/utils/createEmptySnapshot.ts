import { DEFAULT_COHORT, DEFAULT_ENGLISH, DEFAULT_MAJOR } from '~/frontend/constants';
import type { ProgressSnapshot } from '~/frontend/types/progress';
import { createEmptyStatusMaps } from './createEmptyStatusMaps';

export function createEmptySnapshot(): ProgressSnapshot {
  return {
    studentId: '',
    major: DEFAULT_MAJOR,
    cohort: DEFAULT_COHORT,
    english: DEFAULT_ENGLISH,
    statusMap: createEmptyStatusMaps(),
    electives: createEmptyStatusMaps(),
  };
}
