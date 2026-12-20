import { getApi, postApi } from '~/frontend/lib/apiClient';
import type { ApiCallResult } from '~/shared/types/api';

export function loadAdminStats(): Promise<ApiCallResult> {
  return getApi('admin_stats', '');
}

export function resetStudentPassword(studentId: string, newPassword: string): Promise<ApiCallResult> {
  return postApi('admin_reset_password', { action: 'admin_reset_password', studentId, newPassword });
}
