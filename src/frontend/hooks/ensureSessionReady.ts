import { fetchSession, logoutRequest } from '~/frontend/services';
import { useAuthStore, useProgressStore } from '~/frontend/store';

let pendingBootstrap: Promise<void> | null = null;

// Hỏi server xem cookie phiên còn hợp lệ không và có khớp MSSV đang lưu trong máy không.
async function checkServerSession(localStudentId: string): Promise<boolean> {
  try {
    const result = await fetchSession();
    if (!result.ok) {
      return false;
    }
    if (result.body.studentId === localStudentId) {
      return true;
    }
    await logoutRequest();
    return false;
  } catch {
    return false;
  }
}

async function bootstrapSession(): Promise<void> {
  useAuthStore.getState().purgeLegacyPassword();
  useProgressStore.getState().load();
  const loaded = useProgressStore.getState();
  const hasSession = await checkServerSession(loaded.studentId);
  useAuthStore.getState().setAuthenticated(hasSession);
  if (!hasSession) {
    useProgressStore.getState().clearGuestData();
  }
  useAuthStore.getState().setReady(true);
}

// Chạy đúng MỘT lần cho cả app: lần gọi sau trả về cùng kết quả, không gọi lại `me`.
export function ensureSessionReady(): Promise<void> {
  if (useAuthStore.getState().isReady) {
    return Promise.resolve();
  }
  if (!pendingBootstrap) {
    pendingBootstrap = bootstrapSession();
  }
  return pendingBootstrap;
}
