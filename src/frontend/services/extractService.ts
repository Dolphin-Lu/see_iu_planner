import { getExtractApi, pasteExtractText, postExtractApi, uploadExtractFile } from '~/frontend/lib/apiClient';
import type { ExtractCallResult } from '~/frontend/lib/apiClient';
import type { ExtractionData } from '~/shared/types/extraction';

export function uploadDocument(file: File, signal: AbortSignal): Promise<ExtractCallResult> {
  return uploadExtractFile(file, signal);
}

export function readPastedText(text: string, signal: AbortSignal): Promise<ExtractCallResult> {
  return pasteExtractText(text, signal);
}

export function confirmExtraction(extractionId: string, data: ExtractionData): Promise<ExtractCallResult> {
  return postExtractApi('confirm', { extractionId, data });
}

export function listExtractions(): Promise<ExtractCallResult> {
  return getExtractApi('list', '');
}

export function getExtraction(id: string): Promise<ExtractCallResult> {
  return getExtractApi('get', `&id=${encodeURIComponent(id)}`);
}

export function deleteExtraction(id: string): Promise<ExtractCallResult> {
  return postExtractApi('delete', { id });
}

export function getExtractQuota(): Promise<ExtractCallResult> {
  return getExtractApi('quota', '');
}
