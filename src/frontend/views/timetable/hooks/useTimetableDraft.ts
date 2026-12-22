import { useCallback, useEffect, useRef, useState } from 'react';
import { saveTimetable } from '~/frontend/services';
import { useProgressStore, useTimetableDraftStore } from '~/frontend/store';
import { describeExtractError } from '~/frontend/utils';
import type { UseSavedExtractionsResult } from '~/frontend/hooks';

const NO_RECORD_KEY = 'none';

export interface UseTimetableDraftResult {
  hasRestoredDraft: boolean;
  isBaseLoading: boolean;
  isSaving: boolean;
  isAskingDiscard: boolean;
  errorText: string | null;
  save: () => Promise<void>;
  askDiscard: () => void;
  cancelDiscard: () => void;
  confirmDiscard: () => Promise<void>;
}

// Bản nháp thời khóa biểu: khôi phục từ localStorage theo MSSV, nạp bản đã lưu làm nền, và chỉ ghi DB khi bấm Lưu lịch.
export function useTimetableDraft(isReady: boolean, saved: UseSavedExtractionsResult): UseTimetableDraftResult {
  const studentId = useProgressStore((state) => state.studentId);
  const isHydrated = useTimetableDraftStore((state) => state.isHydrated);
  const draftStudentId = useTimetableDraftStore((state) => state.studentId);
  const isDirty = useTimetableDraftStore((state) => state.isDirty);
  const [hasRestoredDraft, setRestoredDraft] = useState(false);
  const [isBaseLoading, setBaseLoading] = useState(false);
  const [isSaving, setSaving] = useState(false);
  const [isAskingDiscard, setAskingDiscard] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const loadedKeyRef = useRef('');
  const savedLatest = saved.latest;
  const savedOpen = saved.open;
  const savedRefresh = saved.refresh;
  const isSavedLoading = saved.isLoading;

  useEffect(() => {
    if (!isReady || !studentId) return;
    if (isHydrated && draftStudentId === studentId) return;
    const restored = useTimetableDraftStore.getState().hydrate(studentId);
    loadedKeyRef.current = '';
    setRestoredDraft(restored);
  }, [isReady, studentId, isHydrated, draftStudentId]);

  const loadBase = useCallback(async () => {
    const key = savedLatest ? `${savedLatest.id}:${savedLatest.updatedAt}` : NO_RECORD_KEY;
    loadedKeyRef.current = key;
    const store = useTimetableDraftStore.getState();
    if (!savedLatest) {
      store.setBase(null, []);
      return;
    }
    setBaseLoading(true);
    const record = await savedOpen(savedLatest.id);
    setBaseLoading(false);
    if (!record) {
      loadedKeyRef.current = '';
      return;
    }
    const latestStore = useTimetableDraftStore.getState();
    if (latestStore.isDirty) return;
    const timetable = record.data.timetable;
    latestStore.setBase(timetable?.term ?? null, timetable?.sessions ?? []);
  }, [savedLatest, savedOpen]);

  useEffect(() => {
    if (!isHydrated || isSavedLoading || isDirty) return;
    const key = savedLatest ? `${savedLatest.id}:${savedLatest.updatedAt}` : NO_RECORD_KEY;
    if (loadedKeyRef.current === key) return;
    loadBase();
  }, [isHydrated, isSavedLoading, isDirty, savedLatest, loadBase]);

  const save = useCallback(async () => {
    const draft = useTimetableDraftStore.getState();
    setSaving(true);
    setErrorText(null);
    try {
      const result = await saveTimetable(draft.term, draft.sessions);
      if (!result.ok) {
        setErrorText(describeExtractError(result.status, result.body.error));
        return;
      }
      const record = result.body.record;
      draft.markSaved(draft.term, draft.sessions);
      loadedKeyRef.current = record ? `${record.id}:${record.updatedAt}` : NO_RECORD_KEY;
      await savedRefresh();
    } catch {
      setErrorText('Không kết nối được máy chủ. Vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  }, [savedRefresh]);

  const askDiscard = useCallback(() => setAskingDiscard(true), []);
  const cancelDiscard = useCallback(() => setAskingDiscard(false), []);

  const confirmDiscard = useCallback(async () => {
    setAskingDiscard(false);
    setErrorText(null);
    useTimetableDraftStore.getState().discardUnplaced();
    await loadBase();
  }, [loadBase]);

  return { hasRestoredDraft, isBaseLoading, isSaving, isAskingDiscard, errorText, save, askDiscard, cancelDiscard, confirmDiscard };
}
