import type { ApiCallResult } from '~/lib/ApiClient';
import { ApiClient } from '~/lib/ApiClient';
import type { ProgressData } from '~/types/api';

export class AuthClient {
  constructor(private readonly api: ApiClient = new ApiClient()) {}

  authenticate(mode: string, studentId: string, password: string, data: ProgressData | undefined): Promise<ApiCallResult> {
    return this.api.post(mode, { action: mode, studentId, password, data });
  }

  requestReset(studentId: string): Promise<ApiCallResult> {
    return this.api.post('request_reset', { action: 'request_reset', studentId });
  }

  confirmReset(studentId: string, otp: string, newPassword: string): Promise<ApiCallResult> {
    return this.api.post('confirm_reset', { action: 'confirm_reset', studentId, otp, newPassword });
  }
}
