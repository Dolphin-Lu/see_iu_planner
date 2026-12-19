import { getApi, postApi } from '~/frontend/lib/apiClient';
import type { ApiCallResult } from '~/shared/types/api';

export function loadAdminStats(adminKey: string): Promise<ApiCallResult> {
  const encodedKey = encodeURIComponent(adminKey);
  return getApi('admin_stats', `&adminKey=${encodedKey}`);
}

export function resetStudentPassword(adminKey: string, studentId: string, newPassword: string): Promise<ApiCallResult> {
  return postApi('admin_reset_password', { action: 'admin_reset_password', adminKey, studentId, newPassword });
}
