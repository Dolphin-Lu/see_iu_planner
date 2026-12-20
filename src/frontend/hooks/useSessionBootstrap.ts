import { useEffect } from 'react';
import { ensureSessionReady } from './ensureSessionReady';

// Gắn ở khung ngoài cùng: khởi tạo phiên đăng nhập một lần khi mở app.
export function useSessionBootstrap(): void {
  useEffect(() => {
    ensureSessionReady();
  }, []);
}
