import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '~/frontend/store';

// Chỉ đọc trạng thái đã khởi tạo một lần ở khung ngoài; chưa đăng nhập thì về trang chủ.
export function useAuthGuard(): boolean {
  const router = useRouter();
  const isReady = useAuthStore((state) => state.isReady);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (!isReady) return;
    if (isAuthenticated) return;
    router.replace('/');
  }, [isReady, isAuthenticated, router]);

  return isReady && isAuthenticated;
}
