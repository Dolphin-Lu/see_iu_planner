import { useEffect } from 'react';
import { useEscapeStore } from '~/frontend/store';

export function useEscapeListener(): void {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const entries = useEscapeStore.getState().entries;
      const top = entries[entries.length - 1];
      if (!top) return;
      top.close();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
}
