import { API_ENDPOINT } from '~/frontend/constants';
import type { ApiCallResult } from '~/shared/types/api';
import { readApiResult } from './readApiResult';
import { retryAfterRefresh } from './retryAfterRefresh';

async function sendGet(action: string, extraQuery: string): Promise<ApiCallResult> {
  const url = `${API_ENDPOINT}?action=${action}${extraQuery}`;
  const response = await fetch(url, { credentials: 'same-origin' });
  return readApiResult(response);
}

export async function getApi(action: string, extraQuery: string): Promise<ApiCallResult> {
  const firstResult = await sendGet(action, extraQuery);
  const finalResult = await retryAfterRefresh(action, firstResult, () => sendGet(action, extraQuery));
  return finalResult;
}
