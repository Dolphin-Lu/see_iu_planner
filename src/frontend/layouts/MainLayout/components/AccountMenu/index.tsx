'use client';

import { useDropdown } from '~/frontend/hooks';

export interface AccountMenuProps {
  authLabel: string;
  isSignedIn: boolean;
  onOpenAuth: () => void;
  onResetPassword: () => void;
  onLogout: () => void;
}

const BUTTON_CLASS =
  'py-2 px-3 text-xs font-semibold rounded-button bg-transparent hover:bg-on-primary/10 border border-on-primary/30 text-on-primary transition truncate max-w-32 sm:max-w-none';
const ITEM_CLASS = 'block w-full h-10 px-4 text-left text-sm font-semibold hover:bg-bg transition';

// Chưa đăng nhập: bấm mở khung đăng nhập. Đã đăng nhập: bấm mở bảng tài khoản.
export function AccountMenu({ authLabel, isSignedIn, onOpenAuth, onResetPassword, onLogout }: AccountMenuProps) {
  const { isOpen, containerRef, toggle, close } = useDropdown();

  if (!isSignedIn) {
    return (
      <button id="authOpenBtn" type="button" onClick={onOpenAuth} className={BUTTON_CLASS}>
        {authLabel}
      </button>
    );
  }

  const handleResetPassword = () => {
    close();
    onResetPassword();
  };
  const handleLogout = () => {
    close();
    onLogout();
  };

  return (
    <div ref={containerRef} className="relative">
      <button id="authOpenBtn" type="button" aria-expanded={isOpen} aria-controls="accountMenu" onClick={toggle} className={BUTTON_CLASS}>
        {authLabel}
      </button>
      {isOpen && (
        <div id="accountMenu" className="absolute right-0 top-full mt-2 w-64 rounded-card border border-border bg-surface text-text shadow-float overflow-hidden">
          <p className="px-4 py-3 text-sm font-bold border-b border-border">{authLabel}</p>
          <button type="button" onClick={handleResetPassword} className={ITEM_CLASS}>
            Đặt lại mật khẩu
          </button>
          <button id="accountLogoutBtn" type="button" onClick={handleLogout} className={`${ITEM_CLASS} text-danger`}>
            Đăng xuất
          </button>
          <p className="px-4 pb-3 text-xs text-text-muted">Bấm Lưu Cloud trước khi đăng xuất để không mất phần vừa tick.</p>
        </div>
      )}
    </div>
  );
}
