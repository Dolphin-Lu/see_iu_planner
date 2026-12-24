import { useCallback, useLayoutEffect, useState } from 'react';
import { useAuthStore, useProgressStore } from '~/frontend/store';
import { isSignedIn } from '~/frontend/utils';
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
  const studentId = useProgressStore((state) => state.studentId);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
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

  const openLogin = () => auth.openModal('login');
  const openRegister = () => auth.openModal('register');
  const openForgotPassword = () => {
    const currentId = auth.studentIdValue;
    auth.closeModal();
    forgot.open(currentId);
  };

  const headerProps: HeaderProps = {
    onCloudSave: () => cloud.save(false),
    account: {
      authLabel: auth.authLabel,
      isSignedIn: isSignedIn(studentId, isAuthenticated),
      onOpenAuth: openLogin,
      onResetPassword: openForgotPassword,
      onLogout: auth.logout,
    },
  };

  return { isReady, detection, auth, forgot, headerProps, openLogin, openRegister, openForgotPassword };
}
