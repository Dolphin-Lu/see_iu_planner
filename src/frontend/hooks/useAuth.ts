import { useCallback, useState } from 'react';
import { GUEST_LABEL } from '~/frontend/constants';
import { authenticate } from '~/frontend/services';
import { useAuthStore, useProgressStore } from '~/frontend/store';
import { detectMajorFromStudentId, isSignedIn, normalizeStudentId } from '~/frontend/utils';
import type { ProgressData } from '~/shared/types/api';
import type { AuthMode } from '~/frontend/types/ui';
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
  initialize: () => void;
  openModal: (mode: AuthMode) => void;
  closeModal: () => void;
  logout: () => void;
  submit: () => Promise<void>;
}

function readSignedIn(): boolean {
  const studentId = useProgressStore.getState().studentId;
  const password = useAuthStore.getState().password;
  return isSignedIn(studentId, password);
}

export function useAuth(detection: StudentIdDetection): UseAuthResult {
  const showToast = useToast();
  const [isAppVisible, setAppVisible] = useState(false);
  const [isModalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<AuthMode>('login');
  const [studentIdValue, setStudentIdValue] = useState('');
  const [passwordValue, setPasswordValue] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);
  const [authLabel, setAuthLabel] = useState(GUEST_LABEL);
  const [isLogoutVisible, setLogoutVisible] = useState(false);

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

  const initialize = useCallback(() => {
    useProgressStore.getState().load();
    useAuthStore.getState().loadPassword();
    const loaded = useProgressStore.getState();
    detection.setInputValue(loaded.studentId);
    refreshLabel();
    if (readSignedIn()) {
      applyAppVisibility(true);
      return;
    }
    useProgressStore.getState().clearGuestData();
    applyAppVisibility(false);
  }, [detection, refreshLabel, applyAppVisibility]);

  const logout = useCallback(() => {
    useProgressStore.getState().signOut();
    useAuthStore.getState().clearPassword();
    refreshLabel();
    applyAppVisibility(false);
    showToast('Đã đăng xuất và làm sạch dữ liệu hiển thị.');
  }, [refreshLabel, applyAppVisibility, showToast]);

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
      useAuthStore.getState().setPassword(password);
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
    submit,
  };
}
