import { API_ENDPOINT } from '~/frontend/constants';
import type { ApiCallResult } from '~/shared/types/api';
import { readApiResult } from './readApiResult';

export async function postApi(action: string, payload: object): Promise<ApiCallResult> {
  const url = `${API_ENDPOINT}?action=${action}`;
  const headers = { 'Content-Type': 'application/json' };
  const bodyText = JSON.stringify(payload);
  const response = await fetch(url, { method: 'POST', headers, body: bodyText });
  return readApiResult(response);
}
