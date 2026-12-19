import { DEFAULT_COHORT, DEFAULT_ENGLISH, DEFAULT_MAJOR, KEY_COHORT, KEY_ELECTIVES, KEY_ENGLISH, KEY_MAJOR, KEY_STATUS_MAP, KEY_STUDENT_ID } from '~/frontend/constants';
import { readLocal } from '~/frontend/lib/browserStorage';
import type { ProgressSnapshot } from '~/frontend/types/progress';
import { readStatusMapsFromStorage } from './readStatusMapsFromStorage';

export function readProgressFromStorage(): ProgressSnapshot {
  return {
    studentId: readLocal(KEY_STUDENT_ID) || '',
    major: readLocal(KEY_MAJOR) || DEFAULT_MAJOR,
    cohort: readLocal(KEY_COHORT) || DEFAULT_COHORT,
    english: readLocal(KEY_ENGLISH) || DEFAULT_ENGLISH,
    statusMap: readStatusMapsFromStorage(KEY_STATUS_MAP),
    electives: readStatusMapsFromStorage(KEY_ELECTIVES),
  };
}
