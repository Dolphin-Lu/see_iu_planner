import { useCallback, useState } from 'react';
import { showToast } from '~/components/ui/useToast';
import { progressStore } from '~/features/progress/hooks/useProgress';
import type { ProgressData } from '~/types/api';
import type { AuthMode } from '~/types/ui';
import { AuthClient } from '../AuthClient';
import { StudentIdDetector } from '../StudentIdDetector';
import type { StudentIdDetection } from './useStudentIdDetection';

const authClient = new AuthClient();
const detector = new StudentIdDetector();
const GUEST_LABEL = 'Đăng nhập / ĐK';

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

export function useAuth(detection: StudentIdDetection): UseAuthResult {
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
    const state = progressStore.getSnapshot();
    if (progressStore.isAuthenticated()) {
      setAuthLabel(`${state.studentId} (${state.cohort})`);
      setLogoutVisible(true);
      return;
    }
    setAuthLabel(GUEST_LABEL);
    setLogoutVisible(false);
  }, []);

  const openModal = useCallback((nextMode: AuthMode) => {
    const state = progressStore.getSnapshot();
    const isLoggedIn = progressStore.isAuthenticated();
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
    progressStore.load();
    const loaded = progressStore.getSnapshot();
    detection.setInputValue(loaded.studentId);
    refreshLabel();
    if (progressStore.isAuthenticated()) {
      applyAppVisibility(true);
      return;
    }
    progressStore.clearGuestData();
    applyAppVisibility(false);
  }, [detection, refreshLabel, applyAppVisibility]);

  const logout = useCallback(() => {
    progressStore.signOut();
    refreshLabel();
    applyAppVisibility(false);
    showToast('Đã đăng xuất và làm sạch dữ liệu hiển thị.');
  }, [refreshLabel, applyAppVisibility]);

  const submit = useCallback(async () => {
    const id = detector.normalize(studentIdValue);
    const password = passwordValue;
    const submitMode = mode;
    setErrorText(null);

    if (!id || password.length < 4) {
      setErrorText('Vui lòng nhập MSSV và mật khẩu (>= 4 ký tự).');
      return;
    }

    const current = progressStore.getSnapshot();
    const detectedMajor = detector.detectMajor(id);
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
      const result = await authClient.authenticate(submitMode, id, password, sentData);
      if (!result.ok) {
        setErrorText(result.body.error || 'Có lỗi xảy ra.');
        return;
      }
      progressStore.signIn(id, password, result.body.data, cleanMajor);
      detection.setInputValue(id);
      refreshLabel();
      detection.detect(id);
      applyAppVisibility(true);
      const welcome = submitMode === 'login' ? `Đã tải đúng dữ liệu của ${id}!` : `Đã tạo tài khoản mới sạch cho ${id}!`;
      showToast(welcome);
    } catch {
      setErrorText('Không kết nối được server Vercel.');
    }
  }, [studentIdValue, passwordValue, mode, detection, refreshLabel, applyAppVisibility]);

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
