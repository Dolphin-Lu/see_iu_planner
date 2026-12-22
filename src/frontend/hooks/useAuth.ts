import { useCallback, useState } from 'react';
import { GUEST_LABEL, PASSWORD_MISMATCH_TEXT } from '~/frontend/constants';
import { authenticate, confirmRegister, logoutRequest, resendOtp, verifyEmail } from '~/frontend/services';
import { useAuthStore, useProgressStore } from '~/frontend/store';
import { describeResendLabel, detectMajorFromStudentId, isSignedIn, normalizeStudentId } from '~/frontend/utils';
import type { ApiCallResult, OtpPurpose, ProgressData } from '~/shared/types/api';
import type { AuthMode } from '~/frontend/types/ui';
import { ensureSessionReady } from './ensureSessionReady';
import { useResendCountdown } from './useResendCountdown';
import { useToast } from './useToast';
import type { StudentIdDetection } from './useStudentIdDetection';

export interface UseAuthResult {
  isAppVisible: boolean;
  isModalOpen: boolean;
  mode: AuthMode;
  studentIdValue: string;
  passwordValue: string;
  confirmPasswordValue: string;
  errorText: string | null;
  isOtpStep: boolean;
  otpValue: string;
  otpEmail: string;
  resendLabel: string;
  isResendDisabled: boolean;
  authLabel: string;
  isLogoutVisible: boolean;
  setStudentIdValue: (value: string) => void;
  setPasswordValue: (value: string) => void;
  setConfirmPasswordValue: (value: string) => void;
  setOtpValue: (value: string) => void;
  backToCredentials: () => void;
  submitOtp: () => Promise<void>;
  resend: () => Promise<void>;
  initialize: () => Promise<void>;
  openModal: (mode: AuthMode) => void;
  closeModal: () => void;
  logout: () => Promise<void>;
  expireSession: () => void;
  submit: () => Promise<void>;
}

function readSignedIn(): boolean {
  const studentId = useProgressStore.getState().studentId;
  const isAuthenticated = useAuthStore.getState().isAuthenticated;
  return isSignedIn(studentId, isAuthenticated);
}

// Khi chuyển trang trong app, phiên đã khởi tạo sẵn: dựng đúng trạng thái ngay từ lần vẽ đầu, không nháy landing.
function readInitialSignedIn(): boolean {
  const isReady = useAuthStore.getState().isReady;
  if (!isReady) {
    return false;
  }
  return readSignedIn();
}

function readInitialLabel(): string {
  if (!readInitialSignedIn()) {
    return GUEST_LABEL;
  }
  const state = useProgressStore.getState();
  return `${state.studentId} (${state.cohort})`;
}

const OTP_LENGTH = 6;
const VERIFY_ERROR_CODE = 'AUTH_EMAIL_NOT_VERIFIED';

interface OtpStepInfo {
  purpose: OtpPurpose;
  email: string;
  seconds: number;
}

// Server báo cần nhập OTP: đăng ký (200, needOtp) hoặc đăng nhập tài khoản chưa xác nhận email (403).
function readOtpStep(result: ApiCallResult): OtpStepInfo | null {
  if (result.ok && result.body.needOtp && result.body.purpose) {
    const email = result.body.email || '';
    const seconds = result.body.resendAfterSeconds || 0;
    return { purpose: result.body.purpose, email, seconds };
  }
  if (!result.ok && result.body.code === VERIFY_ERROR_CODE) {
    const details = result.body.details;
    const email = details?.email || '';
    const seconds = details?.retryAfterSeconds || 0;
    return { purpose: 'verify', email, seconds };
  }
  return null;
}

function resolveMajor(studentId: string): string {
  const detectedMajor = detectMajorFromStudentId(studentId);
  const current = useProgressStore.getState();
  return detectedMajor || current.major;
}

function sendOtpCode(purpose: OtpPurpose | null, id: string, password: string, code: string): Promise<ApiCallResult> {
  if (purpose === 'register') {
    return confirmRegister(id, code);
  }
  return verifyEmail(id, password, code);
}

export function useAuth(detection: StudentIdDetection): UseAuthResult {
  const showToast = useToast();
  const [isAppVisible, setAppVisible] = useState(readInitialSignedIn);
  const [isModalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<AuthMode>('login');
  const [studentIdValue, setStudentIdValue] = useState('');
  const [passwordValue, setPasswordValue] = useState('');
  const [confirmPasswordValue, setConfirmPasswordValue] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);
  const [otpPurpose, setOtpPurpose] = useState<OtpPurpose | null>(null);
  const [otpValue, setOtpValue] = useState('');
  const [otpEmail, setOtpEmail] = useState('');
  const countdown = useResendCountdown();
  const startCountdown = countdown.start;
  const stopCountdown = countdown.stop;
  const [authLabel, setAuthLabel] = useState(readInitialLabel);
  const [isLogoutVisible, setLogoutVisible] = useState(readInitialSignedIn);

  const applyAppVisibility = useCallback((loggedIn: boolean) => {
    setAppVisible(loggedIn);
    setModalOpen(false);
  }, []);

  const refreshLabel = useCallback(() => {
    const state = useProgressStore.getState();
    if (readSignedIn()) {
      setAuthLabel(`${state.studentId} (${state.cohort})`);
      setLogoutVisible(true);
      return;
    }
    setAuthLabel(GUEST_LABEL);
    setLogoutVisible(false);
  }, []);

  const openModal = useCallback((nextMode: AuthMode) => {
    const state = useProgressStore.getState();
    const isLoggedIn = readSignedIn();
    const prefilledId = isLoggedIn ? state.studentId : '';
    setMode(nextMode);
    setStudentIdValue(prefilledId);
    setPasswordValue('');
    setConfirmPasswordValue('');
    setErrorText(null);
    setOtpPurpose(null);
    setOtpValue('');
    stopCountdown();
    setModalOpen(true);
  }, [stopCountdown]);

  const closeModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  const initialize = useCallback(async () => {
    await ensureSessionReady();
    const loaded = useProgressStore.getState();
    detection.setInputValue(loaded.studentId);
    refreshLabel();
    const isSignedInNow = readSignedIn();
    applyAppVisibility(isSignedInNow);
  }, [detection, refreshLabel, applyAppVisibility]);

  const clearLocalSession = useCallback(() => {
    useProgressStore.getState().signOut();
    useAuthStore.getState().setAuthenticated(false);
    refreshLabel();
    applyAppVisibility(false);
  }, [refreshLabel, applyAppVisibility]);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } catch {
      // Mat mang: van lam sach phia trinh duyet; cookie se tu het han.
    }
    clearLocalSession();
    showToast('Đã đăng xuất và làm sạch dữ liệu hiển thị.');
  }, [clearLocalSession, showToast]);

  const expireSession = useCallback(() => {
    clearLocalSession();
    showToast('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
  }, [clearLocalSession, showToast]);

  const finishSignIn = useCallback(
    (id: string, data: ProgressData | null | undefined, cleanMajor: string, signInMode: AuthMode) => {
      useAuthStore.getState().setAuthenticated(true);
      useProgressStore.getState().signIn(id, data, cleanMajor);
      detection.setInputValue(id);
      refreshLabel();
      detection.detect(id);
      applyAppVisibility(true);
      const welcome = signInMode === 'login' ? `Đã tải đúng dữ liệu của ${id}!` : `Đã tạo tài khoản mới sạch cho ${id}!`;
      showToast(welcome);
    },
    [detection, refreshLabel, applyAppVisibility, showToast],
  );

  const showOtpStep = useCallback(
    (purpose: OtpPurpose, email: string, seconds: number) => {
      setOtpPurpose(purpose);
      setOtpEmail(email);
      setOtpValue('');
      startCountdown(seconds);
    },
    [startCountdown],
  );

  const submit = useCallback(async () => {
    const id = normalizeStudentId(studentIdValue);
    const password = passwordValue;
    const submitMode = mode;
    setErrorText(null);

    if (!id || password.length < 4) {
      setErrorText('Vui lòng nhập MSSV và mật khẩu (>= 4 ký tự).');
      return;
    }
    const isMismatch = submitMode === 'register' && password !== confirmPasswordValue;
    if (isMismatch) {
      setErrorText(PASSWORD_MISMATCH_TEXT);
      return;
    }

    const current = useProgressStore.getState();
    const detectedMajor = detectMajorFromStudentId(id);
    const cleanMajor = detectedMajor || current.major;
    const freshData: ProgressData = {
      studentId: id,
      major: cleanMajor,
      cohort: current.cohort,
      english: 'AE1',
      statusMap: { CEA: {}, ET: {} },
      electives: { CEA: {}, ET: {} },
      updatedAt: new Date().toISOString(),
    };
    const sentData = submitMode === 'register' ? freshData : undefined;

    try {
      const result = await authenticate(submitMode, id, password, sentData);
      const otpStep = readOtpStep(result);
      if (otpStep) {
        showOtpStep(otpStep.purpose, otpStep.email, otpStep.seconds);
        return;
      }
      if (!result.ok) {
        setErrorText(result.body.error || 'Có lỗi xảy ra.');
        return;
      }
      finishSignIn(id, result.body.data, cleanMajor, submitMode);
    } catch {
      setErrorText('Không kết nối được server Vercel.');
    }
  }, [studentIdValue, passwordValue, confirmPasswordValue, mode, finishSignIn, showOtpStep]);

  const submitOtp = useCallback(async () => {
    const id = normalizeStudentId(studentIdValue);
    const code = otpValue.trim();
    setErrorText(null);
    if (code.length !== OTP_LENGTH) {
      setErrorText('Vui lòng nhập mã OTP 6 số.');
      return;
    }
    try {
      const result = await sendOtpCode(otpPurpose, id, passwordValue, code);
      if (!result.ok) {
        setErrorText(result.body.error || 'Có lỗi xảy ra.');
        return;
      }
      const cleanMajor = resolveMajor(id);
      const signInMode: AuthMode = otpPurpose === 'register' ? 'register' : 'login';
      finishSignIn(id, result.body.data, cleanMajor, signInMode);
    } catch {
      setErrorText('Không kết nối được server Vercel.');
    }
  }, [studentIdValue, otpValue, otpPurpose, passwordValue, finishSignIn]);

  const resend = useCallback(async () => {
    const id = normalizeStudentId(studentIdValue);
    setErrorText(null);
    if (!otpPurpose) {
      return;
    }
    try {
      const result = await resendOtp(id, otpPurpose, passwordValue);
      if (!result.ok) {
        setErrorText(result.body.error || 'Có lỗi xảy ra.');
        const waitSeconds = result.body.details?.retryAfterSeconds;
        if (waitSeconds) {
          startCountdown(waitSeconds);
        }
        return;
      }
      startCountdown(result.body.resendAfterSeconds || 0);
      showToast(`Đã gửi lại mã OTP về ${result.body.email}.`);
    } catch {
      setErrorText('Không kết nối được server Vercel.');
    }
  }, [studentIdValue, otpPurpose, passwordValue, startCountdown, showToast]);

  const backToCredentials = useCallback(() => {
    setOtpPurpose(null);
    setOtpValue('');
    setErrorText(null);
    stopCountdown();
  }, [stopCountdown]);

  const isOtpStep = otpPurpose !== null;
  const resendLabel = describeResendLabel(countdown.secondsLeft);
  const isResendDisabled = countdown.secondsLeft > 0;

  return {
    isAppVisible,
    isModalOpen,
    mode,
    studentIdValue,
    passwordValue,
    confirmPasswordValue,
    errorText,
    isOtpStep,
    otpValue,
    otpEmail,
    resendLabel,
    isResendDisabled,
    authLabel,
    isLogoutVisible,
    setStudentIdValue,
    setPasswordValue,
    setConfirmPasswordValue,
    setOtpValue,
    backToCredentials,
    submitOtp,
    resend,
    initialize,
    openModal,
    closeModal,
    logout,
    expireSession,
    submit,
  };
}
