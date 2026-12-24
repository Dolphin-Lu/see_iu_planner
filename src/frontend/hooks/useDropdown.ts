import { useEffect, useRef, useState } from 'react';

// Bảng nhỏ xổ xuống: bấm nút để mở/đóng, bấm ra ngoài hoặc nhấn Esc thì đóng.
export function useDropdown() {
  const [isOpen, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      const isInside = containerRef.current?.contains(event.target as Node);
      if (!isInside) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const toggle = () => setOpen((current) => !current);
  const close = () => setOpen(false);

  return { isOpen, containerRef, toggle, close };
}
