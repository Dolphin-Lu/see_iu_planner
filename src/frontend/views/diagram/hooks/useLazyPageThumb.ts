import { useEffect, useRef } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { PICK_THUMB_WIDTH } from '~/frontend/views/diagram/constants';
import { readPageWidth, startPageRender } from '~/frontend/views/diagram/helpers';

// Chỉ vẽ thumbnail khi ô lọt vào khung nhìn; rời đi thì huỷ việc vẽ đang dở.
export function useLazyPageThumb(doc: PDFDocumentProxy, pageNumber: number) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) {
      return;
    }
    let isCancelled = false;
    let cancelRender: (() => void) | null = null;

    async function draw(target: HTMLCanvasElement) {
      const pageWidth = await readPageWidth(doc, pageNumber);
      if (isCancelled) {
        return;
      }
      const scale = PICK_THUMB_WIDTH / pageWidth;
      const render = await startPageRender(doc, pageNumber, target, scale);
      cancelRender = () => render.task.cancel();
      if (isCancelled) {
        render.task.cancel();
        return;
      }
      await render.done.catch(() => undefined);
    }

    const observer = new IntersectionObserver((entries) => {
      const isVisible = entries.some((entry) => entry.isIntersecting);
      if (!isVisible) {
        return;
      }
      observer.disconnect();
      void draw(canvas).catch(() => undefined);
    });
    observer.observe(wrapper);

    return () => {
      isCancelled = true;
      observer.disconnect();
      if (cancelRender) {
        cancelRender();
      }
    };
  }, [doc, pageNumber]);

  return { wrapperRef, canvasRef };
}
