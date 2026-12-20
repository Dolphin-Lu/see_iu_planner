import { useCallback, useState } from 'react';
import { GUEST_LABEL } from '~/frontend/constants';
import { authenticate, logoutRequest } from '~/frontend/services';
import { useAuthStore, useProgressStore } from '~/frontend/store';
import { detectMajorFromStudentId, isSignedIn, normalizeStudentId } from '~/frontend/utils';
import type { ProgressData } from '~/shared/types/api';
import type { AuthMode } from '~/frontend/types/ui';
import { ensureSessionReady } from './ensureSessionReady';
import { useToast } from './useToast';
import type { StudentIdDetection } from './useStudentIdDetection';

export interface UseAuthResult {
  isAppVisible: boolean;
  isModalOpen: boolean;
  mode: AuthMode;
  studentIdValue: string;
  passwordValue: string;
  errorText: string | null;
  authLabel: string;
  isLogoutVisible: boolean;
  setStudentIdValue: (value: string) => void;
  setPasswordValue: (value: string) => void;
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

export function useAuth(detection: StudentIdDetection): UseAuthResult {
  const showToast = useToast();
  const [isAppVisible, setAppVisible] = useState(readInitialSignedIn);
  const [isModalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<AuthMode>('login');
  const [studentIdValue, setStudentIdValue] = useState('');
  const [passwordValue, setPasswordValue] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);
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
    setErrorText(null);
    setModalOpen(true);
  }, []);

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

  const submit = useCallback(async () => {
    const id = normalizeStudentId(studentIdValue);
    const password = passwordValue;
    const submitMode = mode;
    setErrorText(null);

    if (!id || password.length < 4) {
      setErrorText('Vui lòng nhập MSSV và mật khẩu (>= 4 ký tự).');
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
      if (!result.ok) {
        setErrorText(result.body.error || 'Có lỗi xảy ra.');
        return;
      }
      useAuthStore.getState().setAuthenticated(true);
      useProgressStore.getState().signIn(id, result.body.data, cleanMajor);
      detection.setInputValue(id);
      refreshLabel();
      detection.detect(id);
      applyAppVisibility(true);
      const welcome = submitMode === 'login' ? `Đã tải đúng dữ liệu của ${id}!` : `Đã tạo tài khoản mới sạch cho ${id}!`;
      showToast(welcome);
    } catch {
      setErrorText('Không kết nối được server Vercel.');
    }
  }, [studentIdValue, passwordValue, mode, detection, refreshLabel, applyAppVisibility, showToast]);

  return {
    isAppVisible,
    isModalOpen,
    mode,
    studentIdValue,
    passwordValue,
    errorText,
    authLabel,
    isLogoutVisible,
    setStudentIdValue,
    setPasswordValue,
    initialize,
    openModal,
    closeModal,
    logout,
    expireSession,
    submit,
  };
}
