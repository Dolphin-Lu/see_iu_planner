import { useCallback, useEffect, useRef, useState } from 'react';
import { readPastedText } from '~/frontend/services';
import { describeExtractError } from '~/frontend/utils';
import { validatePasteText } from '~/frontend/views/timetable/helpers';
import type { ExtractedResult } from '~/frontend/hooks';

export interface UsePasteTextResult {
  text: string;
  setText: (text: string) => void;
  isReading: boolean;
  elapsedSeconds: number;
  errorText: string | null;
  submitText: (text: string) => Promise<void>;
  cancel: () => void;
  clearError: () => void;
}

const TICK_MS = 1000;

export function usePasteText(onExtracted: (result: ExtractedResult) => void, onFinished?: () => void): UsePasteTextResult {
  const [text, setText] = useState('');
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

  const submitText = useCallback(
    async (text: string) => {
      const problem = validatePasteText(text);
      if (problem) {
        setErrorText(problem);
        return;
      }
      if (isBusyRef.current) return;
      isBusyRef.current = true;
      const controller = new AbortController();
      controllerRef.current = controller;
      setErrorText(null);
      setElapsedSeconds(0);
      setReading(true);
      try {
        const result = await readPastedText(text, controller.signal);
        if (!result.ok || !result.body.data) {
          setErrorText(describeExtractError(result.status, result.body.error));
          return;
        }
        const extractionId = result.body.extractionId ?? null;
        onExtracted({ extractionId, data: result.body.data });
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

  const cancel = useCallback(() => {
    controllerRef.current?.abort();
    isBusyRef.current = false;
    setReading(false);
  }, []);

  const clearError = useCallback(() => {
    setErrorText(null);
  }, []);

  return { text, setText, isReading, elapsedSeconds, errorText, submitText, cancel, clearError };
}
