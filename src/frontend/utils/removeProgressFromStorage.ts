import { KEY_ELECTIVES, KEY_STATUS_MAP, KEY_STUDENT_ID } from '~/frontend/constants';
import { removeLocal } from '~/frontend/lib/browserStorage';

export function removeProgressFromStorage(): void {
  removeLocal(KEY_STUDENT_ID);
  removeLocal(KEY_STATUS_MAP);
  removeLocal(KEY_ELECTIVES);
}
