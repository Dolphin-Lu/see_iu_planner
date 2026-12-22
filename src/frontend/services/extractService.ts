import { getExtractApi, pasteCurriculumText, pasteExtractText, postExtractApi, uploadExtractFile } from '~/frontend/lib/apiClient';
import type { CurriculumSelection, ExtractCallResult } from '~/frontend/lib/apiClient';
import type { ExtractionData, TimetableSession } from '~/shared/types/extraction';

// targetKind 'timetable' cho server biet de chan som khi luoi da kin (chua tru luot).
export function uploadDocument(file: File, signal: AbortSignal, targetKind: string): Promise<ExtractCallResult> {
  return uploadExtractFile(file, signal, targetKind);
}

export function readCurriculumText(text: string, programHint: string, selection: CurriculumSelection | null, signal: AbortSignal): Promise<ExtractCallResult> {
  return pasteCurriculumText(text, programHint, selection, signal);
}

export function readPastedText(text: string, signal: AbortSignal): Promise<ExtractCallResult> {
  return pasteExtractText(text, signal);
}

export function confirmExtraction(extractionId: string, data: ExtractionData): Promise<ExtractCallResult> {
  return postExtractApi('confirm', { extractionId, data });
}

export function saveTimetable(term: string | null, sessions: TimetableSession[]): Promise<ExtractCallResult> {
  return postExtractApi('timetable_save', { term, sessions });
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
