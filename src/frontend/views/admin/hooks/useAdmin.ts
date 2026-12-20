import { useCallback, useState } from 'react';
import { loadAdminStats, resetStudentPassword } from '~/frontend/services';
import { formatDateTimeVi, getErrorMessage, normalizeStudentId } from '~/frontend/utils';
import type { FormMessage } from '~/frontend/types/ui';

export interface AdminAccountRow {
  studentId: string;
  roleText: string;
  createdAtText: string;
  updatedAtText: string;
}

export interface AdminStats {
  totalUsers: number | undefined;
  userListText: string;
  accounts: AdminAccountRow[];
}

export interface UseAdminResult {
  isOpen: boolean;
  resetId: string;
  resetPassword: string;
  stats: AdminStats | null;
  message: FormMessage | null;
  setResetId: (value: string) => void;
  setResetPassword: (value: string) => void;
  close: () => void;
  loadStats: () => Promise<void>;
  submitReset: () => Promise<void>;
}

export function useAdmin(onClose: () => void): UseAdminResult {
  const [resetId, setResetId] = useState('');
  const [resetPassword, setResetPassword] = useState('');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [message, setMessage] = useState<FormMessage | null>(null);

  const loadStats = useCallback(async () => {
    setMessage(null);
    try {
      const result = await loadAdminStats();
      if (!result.ok) throw new Error(result.body.error);
      const users = result.body.users || [];
      const userListText = users.length ? users.join(', ') : 'Chưa có sinh viên nào.';
      const accounts = (result.body.accounts || []).map((account) => ({
        studentId: account.studentId,
        roleText: account.role === 'admin' ? 'Admin' : 'Sinh viên',
        createdAtText: formatDateTimeVi(account.createdAt),
        updatedAtText: formatDateTimeVi(account.updatedAt),
      }));
      setStats({ totalUsers: result.body.totalUsers, userListText, accounts });
    } catch (error) {
      setMessage({ text: getErrorMessage(error), tone: 'error' });
    }
  }, []);

  const submitReset = useCallback(async () => {
    const studentId = normalizeStudentId(resetId);
    try {
      const result = await resetStudentPassword(studentId, resetPassword);
      if (!result.ok) throw new Error(result.body.error);
      setMessage({ text: result.body.message || '', tone: 'success' });
    } catch (error) {
      setMessage({ text: getErrorMessage(error), tone: 'error' });
    }
  }, [resetId, resetPassword]);

  return {
    isOpen: true,
    resetId,
    resetPassword,
    stats,
    message,
    setResetId,
    setResetPassword,
    close: onClose,
    loadStats,
    submitReset,
  };
}
