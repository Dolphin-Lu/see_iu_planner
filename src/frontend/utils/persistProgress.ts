import { KEY_COHORT, KEY_ELECTIVES, KEY_ENGLISH, KEY_MAJOR, KEY_STATUS_MAP, KEY_STUDENT_ID } from '~/frontend/constants';
import { writeLocal } from '~/frontend/lib/browserStorage';
import type { ProgressSnapshot } from '~/frontend/types/progress';

export function persistProgress(snapshot: ProgressSnapshot): void {
  writeLocal(KEY_STUDENT_ID, snapshot.studentId);
  writeLocal(KEY_MAJOR, snapshot.major);
  writeLocal(KEY_COHORT, snapshot.cohort);
  writeLocal(KEY_ENGLISH, snapshot.english);
  writeLocal(KEY_STATUS_MAP, JSON.stringify(snapshot.statusMap));
  writeLocal(KEY_ELECTIVES, JSON.stringify(snapshot.electives));
}
