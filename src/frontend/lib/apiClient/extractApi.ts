import { EXTRACT_ENDPOINT } from '~/frontend/constants';
import { readExtractResult } from './readExtractResult';
import type { ExtractCallResult } from './readExtractResult';
import { retryAfterRefresh } from './retryAfterRefresh';

async function sendExtractGet(action: string, extraQuery: string): Promise<ExtractCallResult> {
  const url = `${EXTRACT_ENDPOINT}?action=${action}${extraQuery}`;
  const response = await fetch(url, { credentials: 'same-origin' });
  return readExtractResult(response);
}

async function sendExtractJson(action: string, payload: object): Promise<ExtractCallResult> {
  const url = `${EXTRACT_ENDPOINT}?action=${action}`;
  const headers = { 'Content-Type': 'application/json' };
  const bodyText = JSON.stringify(payload);
  const response = await fetch(url, { method: 'POST', headers, body: bodyText, credentials: 'same-origin' });
  return readExtractResult(response);
}

// FormData: khong dat Content-Type thu cong, trinh duyet tu them boundary.
async function sendExtractUpload(file: File, signal: AbortSignal): Promise<ExtractCallResult> {
  const form = new FormData();
  form.append('file', file);
  const response = await fetch(EXTRACT_ENDPOINT, { method: 'POST', body: form, credentials: 'same-origin', signal });
  return readExtractResult(response);
}

async function sendExtractPaste(text: string, signal: AbortSignal): Promise<ExtractCallResult> {
  const headers = { 'Content-Type': 'application/json' };
  const bodyText = JSON.stringify({ text });
  const response = await fetch(EXTRACT_ENDPOINT, { method: 'POST', headers, body: bodyText, credentials: 'same-origin', signal });
  return readExtractResult(response);
}

export async function getExtractApi(action: string, extraQuery: string): Promise<ExtractCallResult> {
  const firstResult = await sendExtractGet(action, extraQuery);
  const finalResult = await retryAfterRefresh(action, firstResult, () => sendExtractGet(action, extraQuery));
  return finalResult;
}

export async function postExtractApi(action: string, payload: object): Promise<ExtractCallResult> {
  const firstResult = await sendExtractJson(action, payload);
  const finalResult = await retryAfterRefresh(action, firstResult, () => sendExtractJson(action, payload));
  return finalResult;
}

export async function uploadExtractFile(file: File, signal: AbortSignal): Promise<ExtractCallResult> {
  const firstResult = await sendExtractUpload(file, signal);
  const finalResult = await retryAfterRefresh('upload', firstResult, () => sendExtractUpload(file, signal));
  return finalResult;
}

export async function pasteExtractText(text: string, signal: AbortSignal): Promise<ExtractCallResult> {
  const firstResult = await sendExtractPaste(text, signal);
  const finalResult = await retryAfterRefresh('paste', firstResult, () => sendExtractPaste(text, signal));
  return finalResult;
}
