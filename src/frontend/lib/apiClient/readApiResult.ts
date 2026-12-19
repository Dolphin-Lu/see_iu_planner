import type { ApiCallResult, ApiResponse } from '~/shared/types/api';

export async function readApiResult(response: Response): Promise<ApiCallResult> {
  const body = (await response.json()) as ApiResponse;
  return { ok: response.ok, status: response.status, body };
}
