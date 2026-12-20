import { useCallback, useState } from 'react';
import { ROUTE_TIMETABLE } from '~/frontend/constants';
import { useAuthGuard, useExtractionFlow, usePageReset } from '~/frontend/hooks';
import type { StartTab } from '~/frontend/types/diagram';
import { usePasteText } from './usePasteText';

export function useTimetablePage() {
  const isReady = useAuthGuard();
  const flow = useExtractionFlow('timetable', isReady);
  const [startTab, setStartTab] = useState<StartTab>('paste');
  const paste = usePasteText(flow.handleExtracted, flow.quota.refresh);
  const flowBackToStart = flow.backToStart;
  const flowResetToStart = flow.resetToStart;
  const pasteClearError = paste.clearError;
  const pasteCancel = paste.cancel;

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

  return { isReady, ...flow, backToStart, paste, startTab, setStartTab };
}
