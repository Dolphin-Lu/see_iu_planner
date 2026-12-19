import type { ApiCallResult } from '~/lib/ApiClient';
import { ApiClient } from '~/lib/ApiClient';

export class AdminClient {
  constructor(private readonly api: ApiClient = new ApiClient()) {}

  loadStats(adminKey: string): Promise<ApiCallResult> {
    const encodedKey = encodeURIComponent(adminKey);
    return this.api.get('admin_stats', `&adminKey=${encodedKey}`);
  }

  resetPassword(adminKey: string, studentId: string, newPassword: string): Promise<ApiCallResult> {
    return this.api.post('admin_reset_password', { action: 'admin_reset_password', adminKey, studentId, newPassword });
  }
}
