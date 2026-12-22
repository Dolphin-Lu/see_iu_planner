import { useCallback, useEffect, useRef, useState } from 'react';
import type { NormalizedPoint, RedactRect } from '~/frontend/types/timetable';
import {
  IMAGE_MAX_SOURCE_BYTES,
  IMAGE_MAX_SOURCE_SIDE_PX,
  IMAGE_MIN_RECT_FRACTION,
  IMAGE_READ_ERROR,
  IMAGE_SHRINK_ERROR,
  IMAGE_SIZE_ERROR,
  IMAGE_TYPE_ERROR,
} from '~/frontend/views/timetable/constants';
import { buildRedactRect, isAllowedImageType, readImageSize, renderRedactedImage } from '~/frontend/views/timetable/helpers';

export interface UseImageRedactionResult {
  previewUrl: string | null;
  rects: RedactRect[];
  draftRect: RedactRect | null;
  errorText: string | null;
  isPreparing: boolean;
  setImage: (file: File) => Promise<void>;
  clear: () => void;
  startDraw: (point: NormalizedPoint) => void;
  moveDraw: (point: NormalizedPoint) => void;
  endDraw: () => void;
  undo: () => void;
  clearRects: () => void;
  prepare: () => Promise<File | null>;
}

// Ảnh chụp màn hình đăng ký: kiểm loại/cỡ, xem trước, vẽ vùng che; chỉ ảnh đã che (vẽ lại qua canvas) mới được gửi đi.
export function useImageRedaction(): UseImageRedactionResult {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [rects, setRects] = useState<RedactRect[]>([]);
  const [draftRect, setDraftRect] = useState<RedactRect | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [isPreparing, setPreparing] = useState(false);
  const originRef = useRef<NormalizedPoint | null>(null);
  const urlRef = useRef<string | null>(null);

  const releaseUrl = useCallback(() => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
    }
    urlRef.current = null;
  }, []);

  useEffect(() => {
    return () => releaseUrl();
  }, [releaseUrl]);

  const clear = useCallback(() => {
    releaseUrl();
    setFile(null);
    setPreviewUrl(null);
    setRects([]);
    setDraftRect(null);
    setErrorText(null);
    originRef.current = null;
  }, [releaseUrl]);

  const setImage = useCallback(
    async (next: File) => {
      setErrorText(null);
      if (!isAllowedImageType(next.type)) {
        setErrorText(IMAGE_TYPE_ERROR);
        return;
      }
      if (next.size === 0 || next.size > IMAGE_MAX_SOURCE_BYTES) {
        setErrorText(IMAGE_SIZE_ERROR);
        return;
      }
      try {
        const size = await readImageSize(next);
        if (Math.max(size.width, size.height) > IMAGE_MAX_SOURCE_SIDE_PX) {
          setErrorText(IMAGE_SIZE_ERROR);
          return;
        }
      } catch {
        setErrorText(IMAGE_READ_ERROR);
        return;
      }
      releaseUrl();
      const url = URL.createObjectURL(next);
      urlRef.current = url;
      setFile(next);
      setPreviewUrl(url);
      setRects([]);
    },
    [releaseUrl],
  );

  const startDraw = useCallback((point: NormalizedPoint) => {
    originRef.current = point;
    setDraftRect(buildRedactRect(point, point));
  }, []);

  const moveDraw = useCallback((point: NormalizedPoint) => {
    const origin = originRef.current;
    if (!origin) return;
    setDraftRect(buildRedactRect(origin, point));
  }, []);

  const endDraw = useCallback(() => {
    const finished = draftRect;
    originRef.current = null;
    setDraftRect(null);
    if (!finished) return;
    const isTooSmall = finished.width < IMAGE_MIN_RECT_FRACTION || finished.height < IMAGE_MIN_RECT_FRACTION;
    if (isTooSmall) return;
    setRects((current) => [...current, finished]);
  }, [draftRect]);

  const undo = useCallback(() => {
    setRects((current) => current.slice(0, -1));
  }, []);

  const clearRects = useCallback(() => {
    setRects([]);
  }, []);

  const prepare = useCallback(async (): Promise<File | null> => {
    if (!file) return null;
    setPreparing(true);
    setErrorText(null);
    try {
      const output = await renderRedactedImage(file, rects);
      if (!output) {
        setErrorText(IMAGE_SHRINK_ERROR);
      }
      return output;
    } catch {
      setErrorText(IMAGE_READ_ERROR);
      return null;
    } finally {
      setPreparing(false);
    }
  }, [file, rects]);

  return { previewUrl, rects, draftRect, errorText, isPreparing, setImage, clear, startDraw, moveDraw, endDraw, undo, clearRects, prepare };
}
