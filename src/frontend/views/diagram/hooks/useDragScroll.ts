import { useCallback, useRef, useState } from 'react';
import type { PointerEvent, RefObject } from 'react';

interface DragStart {
  pointerX: number;
  scrollLeft: number;
}

// Giữ chuột trái ở chỗ trống rồi kéo để trượt khung sang trái/phải. Cảm ứng đã có cuộn sẵn của trình duyệt.
export function useDragScroll(scrollerRef: RefObject<HTMLElement | null>) {
  const startRef = useRef<DragStart | null>(null);
  const [isDragging, setDragging] = useState(false);

  const startDrag = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      const scroller = scrollerRef.current;
      const isLeftMouse = event.pointerType === 'mouse' && event.button === 0;
      if (!scroller || !isLeftMouse) return;
      startRef.current = { pointerX: event.clientX, scrollLeft: scroller.scrollLeft };
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    },
    [scrollerRef],
  );

  const moveDrag = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      const scroller = scrollerRef.current;
      const start = startRef.current;
      if (!scroller || !start) return;
      const distance = event.clientX - start.pointerX;
      scroller.scrollLeft = start.scrollLeft - distance;
    },
    [scrollerRef],
  );

  const endDrag = useCallback(() => {
    startRef.current = null;
    setDragging(false);
  }, []);

  return { isDragging, startDrag, moveDrag, endDrag };
}
