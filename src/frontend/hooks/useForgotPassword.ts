import { useCallback, useState } from 'react';
import { FORGOT_CLOSE_DELAY_MS, PASSWORD_MISMATCH_TEXT } from '~/frontend/constants';
import { confirmReset as confirmResetRequest, requestReset } from '~/frontend/services';
import { describeResendLabel, getErrorMessage, normalizeStudentId } from '~/frontend/utils';
import type { FormMessage } from '~/frontend/types/ui';
import type { ApiCallResult } from '~/shared/types/api';
import { useResendCountdown } from './useResendCountdown';

export interface UseForgotPasswordResult {
  isOpen: boolean;
  studentId: string;
  otp: string;
  newPassword: string;
  confirmPassword: string;
  isStep2Visible: boolean;
  sendLabel: string;
  isSendDisabled: boolean;
  message: FormMessage | null;
  setStudentId: (value: string) => void;
  setOtp: (value: string) => void;
  setNewPassword: (value: string) => void;
  setConfirmPassword: (value: string) => void;
  open: (currentAuthId: string) => void;
  close: () => void;
  sendOtp: () => Promise<void>;
  confirmReset: () => Promise<void>;
}

function resolveSendLabel(isStep2Visible: boolean, secondsLeft: number): string {
  if (!isStep2Visible) {
    return 'Gửi mã OTP';
  }
  return describeResendLabel(secondsLeft);
}

export function useForgotPassword(onResetConfirmed: (studentId: string) => void): UseForgotPasswordResult {
  const [isOpen, setOpen] = useState(false);
  const [studentId, setStudentId] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isStep2Visible, setStep2Visible] = useState(false);
  const [message, setMessage] = useState<FormMessage | null>(null);
  const countdown = useResendCountdown();
  const startCountdown = countdown.start;
  const stopCountdown = countdown.stop;

  const open = useCallback((currentAuthId: string) => {
    const currentId = normalizeStudentId(currentAuthId);
    setStudentId(currentId);
    setOtp('');
    setNewPassword('');
    setConfirmPassword('');
    setStep2Visible(false);
    setMessage(null);
    stopCountdown();
    setOpen(true);
  }, [stopCountdown]);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  const startWaitFromError = useCallback(
    (result: ApiCallResult) => {
      const waitSeconds = result.body.details?.retryAfterSeconds;
      if (waitSeconds) {
        startCountdown(waitSeconds);
        setStep2Visible(true);
      }
    },
    [startCountdown],
  );

  const sendOtp = useCallback(async () => {
    const id = normalizeStudentId(studentId);
    setMessage(null);
    if (!id) {
      setMessage({ text: 'Vui lòng nhập MSSV.', tone: 'error' });
      return;
    }
    try {
      const result = await requestReset(id);
      if (!result.ok) {
        startWaitFromError(result);
        throw new Error(result.body.error);
      }
      setMessage({ text: result.body.message || '', tone: 'success' });
      setStep2Visible(true);
      startCountdown(result.body.resendAfterSeconds || 0);
    } catch (error) {
      setMessage({ text: getErrorMessage(error), tone: 'error' });
    }
  }, [studentId, startCountdown, startWaitFromError]);

  const confirmReset = useCallback(async () => {
    const id = normalizeStudentId(studentId);
    const trimmedOtp = otp.trim();
    if (newPassword !== confirmPassword) {
      setMessage({ text: PASSWORD_MISMATCH_TEXT, tone: 'error' });
      return;
    }
    try {
      const result = await confirmResetRequest(id, trimmedOtp, newPassword);
      if (!result.ok) throw new Error(result.body.error);
      setMessage({ text: result.body.message || '', tone: 'success' });
      onResetConfirmed(id);
      setTimeout(() => setOpen(false), FORGOT_CLOSE_DELAY_MS);
    } catch (error) {
      setMessage({ text: getErrorMessage(error), tone: 'error' });
    }
  }, [studentId, otp, newPassword, confirmPassword, onResetConfirmed]);

  const sendLabel = resolveSendLabel(isStep2Visible, countdown.secondsLeft);
  const isSendDisabled = countdown.secondsLeft > 0;

  return {
    isOpen,
    studentId,
    otp,
    newPassword,
    confirmPassword,
    isStep2Visible,
    sendLabel,
    isSendDisabled,
    message,
    setStudentId,
    setOtp,
    setNewPassword,
    setConfirmPassword,
    open,
    close,
    sendOtp,
    confirmReset,
  };
}
