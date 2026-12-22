import { useCallback, useEffect, useRef, useState } from 'react';
import { readCurriculumText, uploadDocument } from '~/frontend/services';
import type { CurriculumSelection, ExtractCallResult } from '~/frontend/lib/apiClient';
import type { ExtractionData } from '~/shared/types/extraction';
import { describeExtractError, validateUploadFile } from '~/frontend/utils';

export interface ExtractedResult {
  extractionId: string | null;
  data: ExtractionData;
  // Tài liệu nhiều chương trình, chưa vẽ được: danh sách tên để người dùng chọn.
  programs?: string[] | null;
}

export interface UseUploadFileResult {
  isReading: boolean;
  elapsedSeconds: number;
  errorText: string | null;
  pickFile: (file: File) => Promise<void>;
  pickText: (text: string, programHint: string, selection: CurriculumSelection | null) => Promise<void>;
  cancel: () => void;
  clearError: () => void;
}

const TICK_MS = 1000;

export function useUploadFile(onExtracted: (result: ExtractedResult) => void, onFinished?: () => void, targetKind: string = ''): UseUploadFileResult {
  const [isReading, setReading] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [errorText, setErrorText] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const isBusyRef = useRef(false);

  useEffect(() => {
    if (!isReading) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((seconds) => seconds + 1);
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [isReading]);

  useEffect(() => {
    return () => controllerRef.current?.abort();
  }, []);

  // Chạy một lần đọc: file hoặc chữ lấy sẵn; call nhận tín hiệu hủy và trả kết quả của máy chủ.
  const runExtraction = useCallback(
    async (call: (signal: AbortSignal) => Promise<ExtractCallResult>) => {
      if (isBusyRef.current) return;
      isBusyRef.current = true;
      const controller = new AbortController();
      controllerRef.current = controller;
      setErrorText(null);
      setElapsedSeconds(0);
      setReading(true);
      try {
        const result = await call(controller.signal);
        if (!result.ok || !result.body.data) {
          setErrorText(describeExtractError(result.status, result.body.error));
          return;
        }
        const extractionId = result.body.extractionId ?? null;
        const programs = result.body.programChoice?.programs ?? null;
        onExtracted({ extractionId, data: result.body.data, programs });
      } catch {
        if (!controller.signal.aborted) {
          setErrorText('Không kết nối được máy chủ. Vui lòng thử lại.');
        }
      } finally {
        isBusyRef.current = false;
        setReading(false);
        onFinished?.();
      }
    },
    [onExtracted, onFinished],
  );

  const pickFile = useCallback(
    async (file: File) => {
      const problem = validateUploadFile(file);
      if (problem) {
        setErrorText(problem);
        return;
      }
      await runExtraction((signal) => uploadDocument(file, signal, targetKind));
    },
    [runExtraction, targetKind],
  );

  // Chữ lấy sẵn từ PDF (sơ đồ): gửi kèm gợi ý ngành để máy chủ chỉ đọc đúng chương trình.
  const pickText = useCallback(
    async (text: string, programHint: string, selection: CurriculumSelection | null) => {
      await runExtraction((signal) => readCurriculumText(text, programHint, selection, signal));
    },
    [runExtraction],
  );

  const cancel = useCallback(() => {
    controllerRef.current?.abort();
    isBusyRef.current = false;
    setReading(false);
  }, []);

  const clearError = useCallback(() => {
    setErrorText(null);
  }, []);

  return { isReading, elapsedSeconds, errorText, pickFile, pickText, cancel, clearError };
}
