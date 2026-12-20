import { useCallback } from 'react';
import type { MouseEvent } from 'react';
import { usePageResetStore } from '~/frontend/store';

// Bấm mục sidebar: luôn thu rail lại; nếu bấm đúng mục đang ở thì không chuyển trang mà phát tín hiệu reset cho trang đó.
export function useSidebarSelect(closeSidebar: () => void) {
  const requestReset = usePageResetStore((state) => state.requestReset);

  return useCallback(
    (event: MouseEvent<HTMLAnchorElement>, href: string, isActive: boolean) => {
      closeSidebar();
      event.currentTarget.blur();
      if (!isActive) return;
      event.preventDefault();
      requestReset(href);
    },
    [closeSidebar, requestReset],
  );
}
