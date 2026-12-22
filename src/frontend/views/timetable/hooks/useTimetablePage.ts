import { useCallback, useEffect, useRef, useState } from 'react';
import { isTimetableGridFull } from '~/shared/utils/timetableRules';
import { ROUTE_TIMETABLE } from '~/frontend/constants';
import { useAuthGuard, useExtractionFlow, usePageReset } from '~/frontend/hooks';
import { useTimetableDraftStore } from '~/frontend/store';
import type { StartTab } from '~/frontend/types/diagram';
import { useImageRedaction } from './useImageRedaction';
import { usePasteText } from './usePasteText';
import { useSessionSelection } from './useSessionSelection';
import { useTimetableDraft } from './useTimetableDraft';
import { useTimetableMerge } from './useTimetableMerge';

export function useTimetablePage() {
  const isReady = useAuthGuard();
  const flow = useExtractionFlow('timetable', isReady);
  const [startTab, setStartTab] = useState<StartTab>('paste');
  const paste = usePasteText(flow.handleExtracted, flow.quota.refresh);
  const image = useImageRedaction();
  const draft = useTimetableDraft(isReady, flow.saved);
  const selection = useSessionSelection();
  const draftTerm = useTimetableDraftStore((state) => state.term);
  const draftSessions = useTimetableDraftStore((state) => state.sessions);
  const draftUnplaced = useTimetableDraftStore((state) => state.unplaced);
  const isDirty = useTimetableDraftStore((state) => state.isDirty);
  const updateUnplaced = useTimetableDraftStore((state) => state.updateUnplaced);
  const removeUnplaced = useTimetableDraftStore((state) => state.removeUnplaced);
  const isGridFull = isTimetableGridFull(draftSessions);
  const flowBackToStart = flow.backToStart;
  const flowResetToStart = flow.resetToStart;
  const flowOpenView = flow.openView;
  const pasteClearError = paste.clearError;
  const pasteCancel = paste.cancel;
  const selectionCancel = selection.cancel;
  const openedRestoredRef = useRef(false);
  const imageClear = image.clear;
  const imagePrepare = image.prepare;
  const uploadPickFile = flow.upload.pickFile;
  const flowScreen = flow.screen;

  // Rời màn đầu (sang soát/xem) thì bỏ ảnh đang giữ trong bộ nhớ.
  useEffect(() => {
    if (flowScreen === 'start') return;
    imageClear();
  }, [flowScreen, imageClear]);

  // Ảnh chỉ đi qua luồng upload hiện có sau khi đã che và vẽ lại qua canvas.
  const submitImage = useCallback(async () => {
    const prepared = await imagePrepare();
    if (!prepared) return;
    await uploadPickFile(prepared);
  }, [imagePrepare, uploadPickFile]);

  const handleMergeDone = useCallback(() => {
    selectionCancel();
    flowOpenView();
  }, [selectionCancel, flowOpenView]);

  const merge = useTimetableMerge(handleMergeDone);
  const mergeBegin = merge.begin;
  const reviewData = flow.review.data;

  // Có bản nháp chưa lưu từ lần trước: mở thẳng màn lịch để người dùng thấy.
  useEffect(() => {
    if (!draft.hasRestoredDraft || openedRestoredRef.current) return;
    openedRestoredRef.current = true;
    flowOpenView();
  }, [draft.hasRestoredDraft, flowOpenView]);

  const backToStart = useCallback(() => {
    flowBackToStart();
    pasteClearError();
  }, [flowBackToStart, pasteClearError]);

  // Bấm lại mục sidebar: hủy đọc (cả file lẫn dán), về màn đầu; nội dung ô dán chưa gửi được giữ nguyên.
  const resetToStart = useCallback(() => {
    pasteCancel();
    flowResetToStart();
    pasteClearError();
  }, [pasteCancel, flowResetToStart, pasteClearError]);

  usePageReset(ROUTE_TIMETABLE, resetToStart);

  const addToTimetable = useCallback(() => {
    mergeBegin(reviewData);
  }, [mergeBegin, reviewData]);

  return {
    isReady,
    ...flow,
    backToStart,
    paste,
    image,
    submitImage,
    startTab,
    setStartTab,
    draft,
    merge,
    selection,
    draftTerm,
    draftSessions,
    draftUnplaced,
    updateUnplaced,
    removeUnplaced,
    isDirty,
    isGridFull,
    addToTimetable,
  };
}
