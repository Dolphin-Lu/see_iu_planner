import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useEscapeListener } from '~/frontend/hooks';
import { fetchSession } from '~/frontend/services';
import { useAdmin } from './useAdmin';
import type { UseAdminResult } from './useAdmin';

export interface UseAdminPageResult {
  isReady: boolean;
  admin: UseAdminResult;
}

// Vao trang: hoi server (me). Khong phai admin thi ve trang chu.
export function useAdminPage(): UseAdminPageResult {
  const router = useRouter();
  useEscapeListener();
  const [isReady, setReady] = useState(false);

  const goHome = useCallback(() => {
    router.replace('/');
  }, [router]);

  const admin = useAdmin(goHome);

  useEffect(() => {
    let isCancelled = false;
    async function checkRole() {
      try {
        const result = await fetchSession();
        if (isCancelled) return;
        if (result.ok && result.body.role === 'admin') {
          setReady(true);
          return;
        }
      } catch {
        // Loi mang: coi nhu khong co quyen.
      }
      if (!isCancelled) goHome();
    }
    checkRole();
    return () => {
      isCancelled = true;
    };
  }, [goHome]);

  return { isReady, admin };
}
