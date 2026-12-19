import { useCallback } from 'react';
import { showToast } from '~/components/ui/useToast';
import { progressStore } from '~/features/progress/hooks/useProgress';
import { ErrorText } from '~/lib/ErrorText';
import type { AuthMode } from '~/types/ui';
import { CloudSyncClient } from '../CloudSyncClient';

const cloudSyncClient = new CloudSyncClient();

export interface UseCloudSyncResult {
  save: (silent: boolean) => Promise<void>;
}

export function useCloudSync(openAuthModal: (mode: AuthMode) => void): UseCloudSyncResult {
  const save = useCallback(
    async (silent: boolean) => {
      const before = progressStore.getSnapshot();
      if (!before.studentId || !before.password) {
        if (!silent) {
          openAuthModal('login');
          showToast('Vui lòng đăng nhập MSSV + Mật khẩu để lưu lên Cloud!');
        }
        return;
      }
      progressStore.persist();
      const payload = progressStore.getPayload();
      try {
        const result = await cloudSyncClient.save(before.studentId, before.password, payload);
        if (!result.ok) throw new Error(result.body.error || 'Lỗi lưu Cloud');
        const after = progressStore.getSnapshot();
        if (!silent) showToast(`Đã lưu dữ liệu MSSV ${after.studentId} (${after.cohort}) lên Cloud!`);
      } catch (error) {
        const message = ErrorText.from(error);
        if (!silent) showToast(message || 'Không kết nối được Vercel Cloud.');
      }
    },
    [openAuthModal],
  );

  return { save };
}
