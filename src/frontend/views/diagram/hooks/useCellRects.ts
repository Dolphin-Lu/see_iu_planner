import { useCallback, useLayoutEffect, useState } from 'react';
import type { RefObject } from 'react';
import type { CellRects } from '~/frontend/types/diagram';
import { readCellRects } from '~/frontend/views/diagram/helpers';

// Do lai vi tri o khi canvas/o doi kich thuoc, cua so doi kich thuoc, hoac du lieu doi (dataKey).
export function useCellRects(canvasRef: RefObject<HTMLElement | null>, dataKey: unknown): CellRects {
  const [rects, setRects] = useState<CellRects>({});

  const measure = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const next = readCellRects(canvas);
    setRects(next);
  }, [canvasRef]);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(canvas);
    const cells = canvas.querySelectorAll('[data-course-code]');
    cells.forEach((cell) => observer.observe(cell));
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [canvasRef, measure, dataKey]);

  return rects;
}
