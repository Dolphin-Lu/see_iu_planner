import { useCallback, useEffect, useRef, useState } from 'react';

// Trạng thái mở rộng bằng chạm (điện thoại/tablet không có hover). Chạm ra ngoài hoặc bấm Escape thì thu lại.
export function useSidebarOpen() {
  const navRef = useRef<HTMLElement>(null);
  const [isOpen, setOpen] = useState(false);

  const toggle = useCallback(() => {
    setOpen((current) => !current);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      const nav = navRef.current;
      const target = event.target as Node;
      if (nav && nav.contains(target)) return;
      setOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setOpen(false);
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return { navRef, isOpen, toggle, close };
}
