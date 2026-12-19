import { useEffect, useRef } from 'react';
import { useEscapeStore } from '~/frontend/store';

export function useEscapeToClose(isOpen: boolean, onClose: () => void): void {
  const closeRef = useRef(onClose);
  const push = useEscapeStore((state) => state.push);
  const remove = useEscapeStore((state) => state.remove);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const token = Symbol('modal');
    push(token, () => closeRef.current());
    return () => remove(token);
  }, [isOpen, push, remove]);
}
