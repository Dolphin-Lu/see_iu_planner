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
async function sendExtractUpload(file: File, signal: AbortSignal, targetKind: string): Promise<ExtractCallResult> {
  const form = new FormData();
  form.append('file', file);
  const url = targetKind ? `${EXTRACT_ENDPOINT}?target=${targetKind}` : EXTRACT_ENDPOINT;
  const response = await fetch(url, { method: 'POST', body: form, credentials: 'same-origin', signal });
  return readExtractResult(response);
}

async function sendExtractPaste(text: string, signal: AbortSignal): Promise<ExtractCallResult> {
  const headers = { 'Content-Type': 'application/json' };
  const bodyText = JSON.stringify({ text });
  const response = await fetch(EXTRACT_ENDPOINT, { method: 'POST', headers, body: bodyText, credentials: 'same-origin', signal });
  return readExtractResult(response);
}

// Người dùng đã chọn một chương trình trong tài liệu nhiều chương trình: đọc lại miễn phí theo bản tạm.
export interface CurriculumSelection {
  extractionId: string;
  program: string;
}

// Chữ lấy từ PDF handbook (target=curriculum), kèm gợi ý ngành của người dùng.
async function sendCurriculumText(text: string, programHint: string, selection: CurriculumSelection | null, signal: AbortSignal): Promise<ExtractCallResult> {
  const headers = { 'Content-Type': 'application/json' };
  const extra = selection ? { extractionId: selection.extractionId, program: selection.program } : {};
  const bodyText = JSON.stringify({ text, programHint, ...extra });
  const url = `${EXTRACT_ENDPOINT}?target=curriculum`;
  const response = await fetch(url, { method: 'POST', headers, body: bodyText, credentials: 'same-origin', signal });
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

export async function uploadExtractFile(file: File, signal: AbortSignal, targetKind: string): Promise<ExtractCallResult> {
  const firstResult = await sendExtractUpload(file, signal, targetKind);
  const finalResult = await retryAfterRefresh('upload', firstResult, () => sendExtractUpload(file, signal, targetKind));
  return finalResult;
}

export async function pasteCurriculumText(text: string, programHint: string, selection: CurriculumSelection | null, signal: AbortSignal): Promise<ExtractCallResult> {
  const firstResult = await sendCurriculumText(text, programHint, selection, signal);
  const finalResult = await retryAfterRefresh('curriculum_text', firstResult, () => sendCurriculumText(text, programHint, selection, signal));
  return finalResult;
}

export async function pasteExtractText(text: string, signal: AbortSignal): Promise<ExtractCallResult> {
  const firstResult = await sendExtractPaste(text, signal);
  const finalResult = await retryAfterRefresh('paste', firstResult, () => sendExtractPaste(text, signal));
  return finalResult;
}
