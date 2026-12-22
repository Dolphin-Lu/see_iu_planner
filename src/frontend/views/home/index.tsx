'use client';

import { ForgotPasswordModal } from '~/frontend/components/ForgotPasswordModal';
import { LoginScreen } from '~/frontend/components/LoginScreen';
import { Toast } from '~/frontend/components/ui';
import { DashboardView } from '~/frontend/views/dashboard';
import { LandingView } from '~/frontend/views/landing';
import { useHome } from './hooks';

// Đổi Landing <-> Dashboard: đổi key để trang mới mờ dần vào, che chỗ nội dung dịch ngang khi thanh bên xuất hiện.
const PAGE_SWAP_CLASS = 'landing-fade-in flex flex-1 flex-col min-w-0';

export function HomeView() {
  const home = useHome();

  if (!home.isReady) return <div className="flex-1 bg-bg" />;

  const dashboard = <DashboardView headerProps={home.headerProps} detection={home.detection} />;
  const landing = <LandingView onOpenLogin={home.openLogin} onOpenRegister={home.openRegister} />;
  const page = home.auth.isAppVisible ? dashboard : landing;
  const pageKey = home.auth.isAppVisible ? 'dashboard' : 'landing';

  return (
    <>
      <div key={pageKey} className={PAGE_SWAP_CLASS}>
        {page}
      </div>
      <Toast />
      <ForgotPasswordModal forgot={home.forgot} />
      <LoginScreen auth={home.auth} onForgotPassword={home.openForgotPassword} />
    </>
  );
}
