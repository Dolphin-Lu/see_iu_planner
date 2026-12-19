import { MAJOR_LABELS } from '~/frontend/constants';
import { normalizeStudentId } from './normalizeStudentId';

export function describeMajorDetection(major: string, rawId: string): string {
  const id = normalizeStudentId(rawId);
  const label = MAJOR_LABELS[major];
  return `Đã tự động nhận diện ngành ${label} từ MSSV ${id}.`;
}
