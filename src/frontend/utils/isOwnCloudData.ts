import type { ProgressData } from '~/shared/types/api';

export function isOwnCloudData(cloudData: ProgressData | null | undefined, studentId: string): boolean {
  if (!cloudData) return false;
  if (!cloudData.studentId) return true;
  const cloudId = cloudData.studentId.toUpperCase();
  return cloudId === studentId;
}
