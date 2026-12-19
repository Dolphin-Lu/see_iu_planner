import { useEffect, useRef } from 'react';
import { escapeStack } from './EscapeStack';

export function useEscapeToClose(isOpen: boolean, onClose: () => void): void {
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const token = Symbol('modal');
    escapeStack.push(token, () => closeRef.current());
    return () => escapeStack.remove(token);
  }, [isOpen]);
}
