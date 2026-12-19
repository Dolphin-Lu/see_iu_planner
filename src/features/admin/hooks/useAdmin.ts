import { useCallback, useState } from 'react';
import { ErrorText } from '~/lib/ErrorText';
import { StudentIdDetector } from '~/features/auth/StudentIdDetector';
import type { FormMessage } from '~/types/ui';
import { AdminClient } from '../AdminClient';

const adminClient = new AdminClient();
const detector = new StudentIdDetector();

export interface AdminStats {
  totalUsers: number | undefined;
  userListText: string;
}

export interface UseAdminResult {
  isOpen: boolean;
  adminKey: string;
  resetId: string;
  resetPassword: string;
  stats: AdminStats | null;
  message: FormMessage | null;
  setAdminKey: (value: string) => void;
  setResetId: (value: string) => void;
  setResetPassword: (value: string) => void;
  open: () => void;
  close: () => void;
  loadStats: () => Promise<void>;
  submitReset: () => Promise<void>;
}

export function useAdmin(): UseAdminResult {
  const [isOpen, setOpen] = useState(false);
  const [adminKey, setAdminKey] = useState('');
  const [resetId, setResetId] = useState('');
  const [resetPassword, setResetPassword] = useState('');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [message, setMessage] = useState<FormMessage | null>(null);

  const open = useCallback(() => {
    setMessage(null);
    setOpen(true);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  const loadStats = useCallback(async () => {
    setMessage(null);
    try {
      const result = await adminClient.loadStats(adminKey);
      if (!result.ok) throw new Error(result.body.error);
      const users = result.body.users || [];
      const userListText = users.length ? users.join(', ') : 'Chưa có sinh viên nào.';
      setStats({ totalUsers: result.body.totalUsers, userListText });
    } catch (error) {
      setMessage({ text: ErrorText.from(error), tone: 'error' });
    }
  }, [adminKey]);

  const submitReset = useCallback(async () => {
    const studentId = detector.normalize(resetId);
    try {
      const result = await adminClient.resetPassword(adminKey, studentId, resetPassword);
      if (!result.ok) throw new Error(result.body.error);
      setMessage({ text: result.body.message || '', tone: 'success' });
    } catch (error) {
      setMessage({ text: ErrorText.from(error), tone: 'error' });
    }
  }, [adminKey, resetId, resetPassword]);

  return {
    isOpen,
    adminKey,
    resetId,
    resetPassword,
    stats,
    message,
    setAdminKey,
    setResetId,
    setResetPassword,
    open,
    close,
    loadStats,
    submitReset,
  };
}
