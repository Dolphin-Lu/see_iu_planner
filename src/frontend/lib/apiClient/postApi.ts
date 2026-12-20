import { API_ENDPOINT } from '~/frontend/constants';
import type { ApiCallResult } from '~/shared/types/api';
import { readApiResult } from './readApiResult';
import { retryAfterRefresh } from './retryAfterRefresh';

async function sendPost(action: string, payload: object): Promise<ApiCallResult> {
  const url = `${API_ENDPOINT}?action=${action}`;
  const headers = { 'Content-Type': 'application/json' };
  const bodyText = JSON.stringify(payload);
  const response = await fetch(url, { method: 'POST', headers, body: bodyText, credentials: 'same-origin' });
  return readApiResult(response);
}

export async function postApi(action: string, payload: object): Promise<ApiCallResult> {
  const firstResult = await sendPost(action, payload);
  const finalResult = await retryAfterRefresh(action, firstResult, () => sendPost(action, payload));
  return finalResult;
}
