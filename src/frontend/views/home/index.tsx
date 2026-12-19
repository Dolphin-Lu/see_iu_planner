'use client';

import { AdminModal } from '~/frontend/components/AdminModal';
import { ForgotPasswordModal } from '~/frontend/components/ForgotPasswordModal';
import { LoginScreen } from '~/frontend/components/LoginScreen';
import { Toast } from '~/frontend/components/ui';
import { DashboardView } from '../dashboard';
import { LandingView } from '../landing';
import { useHome } from './hooks';

export function HomeView() {
  const home = useHome();

  if (!home.isReady) return <div className="flex-1 bg-bg" />;

  const dashboard = <DashboardView headerProps={home.headerProps} detection={home.detection} />;
  const landing = <LandingView onOpenLogin={home.openLogin} onOpenRegister={home.openRegister} />;
  const page = home.auth.isAppVisible ? dashboard : landing;

  return (
    <>
      {page}
      <Toast />
      <ForgotPasswordModal forgot={home.forgot} />
      <LoginScreen auth={home.auth} onForgotPassword={home.openForgotPassword} onOpenAdmin={home.admin.open} />
      <AdminModal admin={home.admin} />
    </>
  );
}
