import type { ProgressData } from '~/shared/types/api';
import type { ProgressSnapshot } from '~/frontend/types/progress';

export function buildProgressPayload(snapshot: ProgressSnapshot): ProgressData {
  return {
    studentId: snapshot.studentId,
    major: snapshot.major,
    cohort: snapshot.cohort,
    english: snapshot.english,
    statusMap: snapshot.statusMap,
    electives: snapshot.electives,
    updatedAt: new Date().toISOString(),
  };
}
