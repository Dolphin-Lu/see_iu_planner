import { useCallback } from 'react';
import { useAuthStore, useProgressStore } from '~/frontend/store';
import { saveProgress } from '~/frontend/services';
import { buildProgressPayload, getErrorMessage, isSignedIn, persistProgress } from '~/frontend/utils';
import type { AuthMode } from '~/frontend/types/ui';
import { useToast } from './useToast';

export interface UseCloudSyncResult {
  save: (silent: boolean) => Promise<void>;
}

export function useCloudSync(openAuthModal: (mode: AuthMode) => void): UseCloudSyncResult {
  const showToast = useToast();

  const save = useCallback(
    async (silent: boolean) => {
      const before = useProgressStore.getState();
      const password = useAuthStore.getState().password;
      if (!isSignedIn(before.studentId, password)) {
        if (!silent) {
          openAuthModal('login');
          showToast('Vui lòng đăng nhập MSSV + Mật khẩu để lưu lên Cloud!');
        }
        return;
      }
      persistProgress(before);
      const payload = buildProgressPayload(before);
      try {
        const result = await saveProgress(before.studentId, password, payload);
        if (!result.ok) throw new Error(result.body.error || 'Lỗi lưu Cloud');
        const after = useProgressStore.getState();
        if (!silent) showToast(`Đã lưu dữ liệu MSSV ${after.studentId} (${after.cohort}) lên Cloud!`);
      } catch (error) {
        const message = getErrorMessage(error);
        if (!silent) showToast(message || 'Không kết nối được Vercel Cloud.');
      }
    },
    [openAuthModal, showToast],
  );

  return { save };
}
