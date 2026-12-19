import { API_ENDPOINT } from '~/frontend/constants';
import type { ApiCallResult } from '~/shared/types/api';
import { readApiResult } from './readApiResult';

export async function getApi(action: string, extraQuery: string): Promise<ApiCallResult> {
  const url = `${API_ENDPOINT}?action=${action}${extraQuery}`;
  const response = await fetch(url);
  return readApiResult(response);
}
