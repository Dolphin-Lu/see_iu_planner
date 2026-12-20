import { postApi } from '~/frontend/lib/apiClient';
import type { ApiCallResult, ProgressData } from '~/shared/types/api';

export function saveProgress(studentId: string, data: ProgressData): Promise<ApiCallResult> {
  return postApi('save', { action: 'save', studentId, data });
}
