import { useCallback, useState } from 'react';
import { FORGOT_CLOSE_DELAY_MS } from '~/frontend/constants';
import { confirmReset as confirmResetRequest, requestReset } from '~/frontend/services';
import { getErrorMessage, normalizeStudentId } from '~/frontend/utils';
import type { FormMessage } from '~/frontend/types/ui';

export interface UseForgotPasswordResult {
  isOpen: boolean;
  studentId: string;
  otp: string;
  newPassword: string;
  isStep2Visible: boolean;
  message: FormMessage | null;
  setStudentId: (value: string) => void;
  setOtp: (value: string) => void;
  setNewPassword: (value: string) => void;
  open: (currentAuthId: string) => void;
  close: () => void;
  sendOtp: () => Promise<void>;
  confirmReset: () => Promise<void>;
}

export function useForgotPassword(onResetConfirmed: (studentId: string) => void): UseForgotPasswordResult {
  const [isOpen, setOpen] = useState(false);
  const [studentId, setStudentId] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isStep2Visible, setStep2Visible] = useState(false);
  const [message, setMessage] = useState<FormMessage | null>(null);

  const open = useCallback((currentAuthId: string) => {
    const currentId = normalizeStudentId(currentAuthId);
    setStudentId(currentId);
    setOtp('');
    setNewPassword('');
    setStep2Visible(false);
    setMessage(null);
    setOpen(true);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  const sendOtp = useCallback(async () => {
    const id = normalizeStudentId(studentId);
    setMessage(null);
    if (!id) {
      setMessage({ text: 'Vui lòng nhập MSSV.', tone: 'error' });
      return;
    }
    try {
      const result = await requestReset(id);
      if (!result.ok) throw new Error(result.body.error);
      setMessage({ text: result.body.message || '', tone: 'success' });
      setStep2Visible(true);
    } catch (error) {
      setMessage({ text: getErrorMessage(error), tone: 'error' });
    }
  }, [studentId]);

  const confirmReset = useCallback(async () => {
    const id = normalizeStudentId(studentId);
    const trimmedOtp = otp.trim();
    try {
      const result = await confirmResetRequest(id, trimmedOtp, newPassword);
      if (!result.ok) throw new Error(result.body.error);
      setMessage({ text: result.body.message || '', tone: 'success' });
      onResetConfirmed(id);
      setTimeout(() => setOpen(false), FORGOT_CLOSE_DELAY_MS);
    } catch (error) {
      setMessage({ text: getErrorMessage(error), tone: 'error' });
    }
  }, [studentId, otp, newPassword, onResetConfirmed]);

  return {
    isOpen,
    studentId,
    otp,
    newPassword,
    isStep2Visible,
    message,
    setStudentId,
    setOtp,
    setNewPassword,
    open,
    close,
    sendOtp,
    confirmReset,
  };
}
