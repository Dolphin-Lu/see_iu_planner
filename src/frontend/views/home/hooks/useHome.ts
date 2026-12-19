import { useCallback, useEffect, useState } from 'react';
import { useAdmin, useAuth, useCloudSync, useEscapeListener, useForgotPassword, useStudentIdDetection } from '~/frontend/hooks';
import type { StudentIdDetection, UseAdminResult, UseAuthResult, UseForgotPasswordResult } from '~/frontend/hooks';
import type { HeaderProps } from '~/frontend/layouts/MainLayout';

export interface UseHomeResult {
  isReady: boolean;
  detection: StudentIdDetection;
  auth: UseAuthResult;
  admin: UseAdminResult;
  forgot: UseForgotPasswordResult;
  headerProps: HeaderProps;
  openLogin: () => void;
  openRegister: () => void;
  openForgotPassword: () => void;
}

export function useHome(): UseHomeResult {
  const [isReady, setReady] = useState(false);
  const detection = useStudentIdDetection();
  const auth = useAuth(detection);
  const cloud = useCloudSync(auth.openModal);
  const admin = useAdmin();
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

  useEffect(() => {
    initializeAuth();
    setReady(true);
    // Chỉ chạy một lần sau khi mount: lúc này mới được đọc localStorage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const headerProps: HeaderProps = {
    authLabel: auth.authLabel,
    onCloudSave: () => cloud.save(false),
    onOpenAuth: () => auth.openModal('login'),
    onOpenAdmin: admin.open,
  };

  const openLogin = () => auth.openModal('login');
  const openRegister = () => auth.openModal('register');
  const openForgotPassword = () => forgot.open(auth.studentIdValue);

  return { isReady, detection, auth, admin, forgot, headerProps, openLogin, openRegister, openForgotPassword };
}
