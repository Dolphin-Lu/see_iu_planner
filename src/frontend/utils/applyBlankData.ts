import { DEFAULT_ENGLISH } from '~/frontend/constants';
import type { ProgressSnapshot } from '~/frontend/types/progress';
import { createEmptyStatusMaps } from './createEmptyStatusMaps';

export function applyBlankData(base: ProgressSnapshot, fallbackMajor: string): ProgressSnapshot {
  return {
    ...base,
    major: fallbackMajor,
    english: DEFAULT_ENGLISH,
    statusMap: createEmptyStatusMaps(),
    electives: createEmptyStatusMaps(),
  };
}
