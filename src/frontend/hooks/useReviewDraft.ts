import { useCallback, useRef, useState } from 'react';
import { confirmExtraction } from '~/frontend/services';
import type { CurriculumCourse, ExtractionData, ExtractionPublicRecord, TimetableSession } from '~/shared/types/extraction';
import {
  addTimetableSession,
  deleteCurriculumCourse,
  deleteTimetableSession,
  describeExtractError,
  getReviewBlocker,
  patchCurriculumCourse,
  patchTimetableSession,
  patchTimetableTerm,
} from '~/frontend/utils';

export interface UseReviewDraftResult {
  extractionId: string | null;
  data: ExtractionData | null;
  isSaving: boolean;
  errorText: string | null;
  start: (extractionId: string | null, data: ExtractionData) => void;
  reset: () => void;
  editCourse: (semesterOrder: number, courseIndex: number, patch: Partial<CurriculumCourse>) => void;
  removeCourse: (semesterOrder: number, courseIndex: number) => void;
  editSession: (index: number, patch: Partial<TimetableSession>) => void;
  removeSession: (index: number) => void;
  addSession: () => void;
  editTerm: (term: string) => void;
  confirm: () => Promise<ExtractionPublicRecord | null>;
}

export function useReviewDraft(): UseReviewDraftResult {
  const [extractionId, setExtractionId] = useState<string | null>(null);
  const [data, setData] = useState<ExtractionData | null>(null);
  const [isSaving, setSaving] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const isConfirmingRef = useRef(false);

  const start = useCallback((nextId: string | null, nextData: ExtractionData) => {
    setExtractionId(nextId);
    setData(nextData);
    setErrorText(null);
  }, []);

  const reset = useCallback(() => {
    setExtractionId(null);
    setData(null);
    setErrorText(null);
  }, []);

  const editCourse = useCallback((semesterOrder: number, courseIndex: number, patch: Partial<CurriculumCourse>) => {
    setData((current) => (current ? patchCurriculumCourse(current, semesterOrder, courseIndex, patch) : current));
  }, []);

  const removeCourse = useCallback((semesterOrder: number, courseIndex: number) => {
    setData((current) => (current ? deleteCurriculumCourse(current, semesterOrder, courseIndex) : current));
  }, []);

  const editSession = useCallback((index: number, patch: Partial<TimetableSession>) => {
    setData((current) => (current ? patchTimetableSession(current, index, patch) : current));
  }, []);

  const removeSession = useCallback((index: number) => {
    setData((current) => (current ? deleteTimetableSession(current, index) : current));
  }, []);

  const addSession = useCallback(() => {
    setData((current) => (current ? addTimetableSession(current) : current));
  }, []);

  const editTerm = useCallback((term: string) => {
    setData((current) => (current ? patchTimetableTerm(current, term) : current));
  }, []);

  const confirm = useCallback(async (): Promise<ExtractionPublicRecord | null> => {
    if (!data || !extractionId) {
      return null;
    }
    const blocker = getReviewBlocker(data);
    if (blocker) {
      setErrorText(blocker);
      return null;
    }
    if (isConfirmingRef.current) {
      return null;
    }
    isConfirmingRef.current = true;
    setSaving(true);
    setErrorText(null);
    try {
      const result = await confirmExtraction(extractionId, data);
      if (!result.ok || !result.body.record) {
        setErrorText(describeExtractError(result.status, result.body.error));
        return null;
      }
      return result.body.record;
    } catch {
      setErrorText('Không kết nối được máy chủ. Vui lòng thử lại.');
      return null;
    } finally {
      isConfirmingRef.current = false;
      setSaving(false);
    }
  }, [data, extractionId]);

  return { extractionId, data, isSaving, errorText, start, reset, editCourse, removeCourse, editSession, removeSession, addSession, editTerm, confirm };
}
