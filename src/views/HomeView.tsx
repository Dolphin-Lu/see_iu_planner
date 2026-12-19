'use client';

import { useCallback, useEffect, useState } from 'react';
import { Toast } from '~/components/ui/Toast';
import { showToast } from '~/components/ui/useToast';
import { AdminModal } from '~/features/admin/components/AdminModal';
import { useAdmin } from '~/features/admin/hooks/useAdmin';
import { ForgotPasswordModal } from '~/features/auth/components/ForgotPasswordModal';
import { LoginScreen } from '~/features/auth/components/LoginScreen';
import { useAuth } from '~/features/auth/hooks/useAuth';
import { useForgotPassword } from '~/features/auth/hooks/useForgotPassword';
import { useStudentIdDetection } from '~/features/auth/hooks/useStudentIdDetection';
import { useCloudSync } from '~/features/cloud-sync/hooks/useCloudSync';
import { CourseModal } from '~/features/curriculum/components/CourseModal';
import { progressStore, useProgress } from '~/features/progress/hooks/useProgress';
import { MainLayout } from '~/layouts/MainLayout';
import type { HeaderProps } from '~/components/layout/Header';
import type { SettingsBarProps } from '~/features/progress/components/SettingsBar';
import { DashboardView } from './DashboardView';
import { LandingView } from './LandingView';

export function HomeView() {
  const [isReady, setReady] = useState(false);
  const [openCourseCode, setOpenCourseCode] = useState<string | null>(null);
  const progress = useProgress();
  const detection = useStudentIdDetection();
  const auth = useAuth(detection);
  const cloud = useCloudSync(auth.openModal);
  const admin = useAdmin();
  const setAuthStudentId = auth.setStudentIdValue;

  const handleResetConfirmed = useCallback(
    (studentId: string) => {
      setAuthStudentId(studentId);
    },
    [setAuthStudentId],
  );
  const forgot = useForgotPassword(handleResetConfirmed);

  useEffect(() => {
    auth.initialize();
    setReady(true);
    // Chỉ chạy một lần sau khi mount: lúc này mới được đọc localStorage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isReady) return <div className="flex-1 bg-bg" />;

  const handleCohortChange = (cohort: string) => {
    progressStore.setCohort(cohort);
    showToast(`Đã chuyển sang khóa ${cohort} (tạm dùng khung Handbook 2024 cho đến khi cập nhật PDF riêng).`);
  };

  const settingsBarProps: SettingsBarProps = {
    studentIdValue: detection.inputValue,
    major: progress.major,
    cohort: progress.cohort,
    english: progress.english,
    detectBannerText: detection.bannerText,
    onStudentIdInput: detection.handleInput,
    onMajorChange: (major) => progressStore.setMajor(major),
    onCohortChange: handleCohortChange,
    onEnglishChange: (english) => progressStore.setEnglish(english),
  };

  const headerProps: HeaderProps = {
    authLabel: auth.authLabel,
    onCloudSave: () => cloud.save(false),
    onOpenAuth: () => auth.openModal('login'),
    onOpenAdmin: admin.open,
  };

  const handleOpenLogin = () => auth.openModal('login');
  const handleOpenRegister = () => auth.openModal('register');

  const dashboard = (
    <div className="flex-1 flex flex-col landing-fade-in">
      <MainLayout isHidden={false} headerProps={headerProps}>
        <DashboardView onOpenCourse={setOpenCourseCode} settingsBarProps={settingsBarProps} />
      </MainLayout>
    </div>
  );
  const landing = <LandingView onOpenLogin={handleOpenLogin} onOpenRegister={handleOpenRegister} />;
  const page = auth.isAppVisible ? dashboard : landing;

  return (
    <>
      {page}
      <CourseModal code={openCourseCode} onClose={() => setOpenCourseCode(null)} />
      <Toast />
      <ForgotPasswordModal forgot={forgot} />
      <LoginScreen auth={auth} onForgotPassword={() => forgot.open(auth.studentIdValue)} onOpenAdmin={admin.open} />
      <AdminModal admin={admin} />
    </>
  );
}
