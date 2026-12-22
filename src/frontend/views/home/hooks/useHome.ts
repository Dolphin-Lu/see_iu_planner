import { useCallback, useLayoutEffect, useState } from 'react';
import { useAuthStore } from '~/frontend/store';
import { useAuth, useCloudSync, useEscapeListener, useForgotPassword, useStudentIdDetection } from '~/frontend/hooks';
import type { StudentIdDetection, UseAuthResult, UseForgotPasswordResult } from '~/frontend/hooks';
import type { HeaderProps } from '~/frontend/layouts/MainLayout';

export interface UseHomeResult {
  isReady: boolean;
  detection: StudentIdDetection;
  auth: UseAuthResult;
  forgot: UseForgotPasswordResult;
  headerProps: HeaderProps;
  openLogin: () => void;
  openRegister: () => void;
  openForgotPassword: () => void;
}

export function useHome(): UseHomeResult {
  const [isReady, setReady] = useState(() => useAuthStore.getState().isReady);
  const detection = useStudentIdDetection();
  const auth = useAuth(detection);
  const cloud = useCloudSync(auth.openModal, auth.expireSession);
  const setAuthStudentId = auth.setStudentIdValue;
  const initializeAuth = auth.initialize;

  useEscapeListener();

  const handleResetConfirmed = useCallback(
    (studentId: string) => {
      setAuthStudentId(studentId);
    },
    [setAuthStudentId],
  );
  const forgot = useForgotPassword(handleResetConfirmed);

  useLayoutEffect(() => {
    initializeAuth().then(() => setReady(true));
    // Chạy một lần sau mount nhưng trước lần vẽ đầu của trình duyệt: đọc localStorage không gây nhảy hình.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const headerProps: HeaderProps = {
    authLabel: auth.authLabel,
    onCloudSave: () => cloud.save(false),
    onOpenAuth: () => auth.openModal('login'),
  };

  const openLogin = () => auth.openModal('login');
  const openRegister = () => auth.openModal('register');
  const openForgotPassword = () => {
    const currentId = auth.studentIdValue;
    auth.closeModal();
    forgot.open(currentId);
  };

  return { isReady, detection, auth, forgot, headerProps, openLogin, openRegister, openForgotPassword };
}
