import { useEffect, useRef } from 'react';
import { usePageResetStore } from '~/frontend/store';

// Gọi onReset mỗi khi người dùng bấm lại mục sidebar của chính trang này (không gọi ở lần mount đầu).
export function usePageReset(path: string, onReset: () => void): void {
  const nonce = usePageResetStore((state) => state.nonces[path] ?? 0);
  const lastNonceRef = useRef(nonce);
  const handlerRef = useRef(onReset);

  useEffect(() => {
    handlerRef.current = onReset;
  }, [onReset]);

  useEffect(() => {
    if (nonce === lastNonceRef.current) return;
    lastNonceRef.current = nonce;
    handlerRef.current();
  }, [nonce]);
}
