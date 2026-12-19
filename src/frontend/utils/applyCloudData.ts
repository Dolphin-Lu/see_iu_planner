import { DEFAULT_ENGLISH } from '~/frontend/constants';
import type { ProgressData } from '~/shared/types/api';
import type { ProgressSnapshot } from '~/frontend/types/progress';
import { pickStatusMaps } from './pickStatusMaps';

export function applyCloudData(base: ProgressSnapshot, data: ProgressData, fallbackMajor: string): ProgressSnapshot {
  return {
    ...base,
    major: data.major || fallbackMajor,
    cohort: data.cohort || base.cohort,
    english: data.english || DEFAULT_ENGLISH,
    statusMap: pickStatusMaps(data.statusMap),
    electives: pickStatusMaps(data.electives),
  };
}
