'use client';

import { Modal } from '~/frontend/components/ui';
import { MODAL_CLOSE_BUTTON_CLASS, MODAL_HEADER_CLASS, MODAL_PANEL_CLASS } from '~/frontend/constants';
import { useEscapeToClose } from '~/frontend/hooks';
import type { UseAuthResult } from '~/frontend/hooks';
import { AuthForm } from './components/AuthForm';

interface LoginScreenProps {
  auth: UseAuthResult;
  onForgotPassword: () => void;
  onOpenAdmin: () => void;
}

export function LoginScreen({ auth, onForgotPassword, onOpenAdmin }: LoginScreenProps) {
  const isOpen = auth.isModalOpen;
  const closeModal = auth.closeModal;

  useEscapeToClose(isOpen, closeModal);

  return (
    <Modal id="authModal" isOpen={isOpen} panelClassName={MODAL_PANEL_CLASS} onBackdropClick={closeModal}>
      <div className={MODAL_HEADER_CLASS}>
        <h3 className="text-base font-bold">Đăng nhập hệ thống Sinh viên</h3>
        <button id="closeAuthModalBtn" onClick={closeModal} className={MODAL_CLOSE_BUTTON_CLASS} title="Đóng">
          ✕
        </button>
      </div>
      <AuthForm auth={auth} onForgotPassword={onForgotPassword} />
      <p className="px-6 pb-5 text-xs text-text-muted">
        Mỗi sinh viên có dữ liệu riêng biệt và được bảo mật bằng mật khẩu trên Cloud.{' '}
        <button id="loginAdminLink" type="button" onClick={onOpenAdmin} className="ml-1 text-primary hover:text-accent-text underline">
          Quản trị (Admin)
        </button>
      </p>
    </Modal>
  );
}
