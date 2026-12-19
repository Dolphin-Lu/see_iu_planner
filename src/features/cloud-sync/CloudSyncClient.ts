import type { ApiCallResult } from '~/lib/ApiClient';
import { ApiClient } from '~/lib/ApiClient';
import type { ProgressData } from '~/types/api';

export class CloudSyncClient {
  constructor(private readonly api: ApiClient = new ApiClient()) {}

  save(studentId: string, password: string, data: ProgressData): Promise<ApiCallResult> {
    return this.api.post('save', { action: 'save', studentId, password, data });
  }
}
