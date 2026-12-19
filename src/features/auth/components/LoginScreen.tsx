'use client';

import { Modal } from '~/components/ui/Modal';
import { useEscapeToClose } from '~/lib/useEscapeToClose';
import type { UseAuthResult } from '../hooks/useAuth';
import { AuthForm } from './AuthForm';

const PANEL_CLASS = 'bg-surface rounded-card max-w-md w-full shadow-modal border border-border overflow-hidden';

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
    <Modal id="authModal" isOpen={isOpen} panelClassName={PANEL_CLASS} onBackdropClick={closeModal}>
      <div className="bg-primary text-on-primary px-6 py-4 flex items-center justify-between">
        <h3 className="text-base font-bold">Đăng nhập hệ thống Sinh viên</h3>
        <button
          id="closeAuthModalBtn"
          onClick={closeModal}
          className="p-1 rounded-lg hover:bg-on-primary/10 text-on-primary-muted hover:text-on-primary"
          title="Đóng"
        >
          ✕
        </button>
      </div>
      <AuthForm auth={auth} onForgotPassword={onForgotPassword} />
      <p className="px-6 pb-5 text-xs text-text-muted">
        Mỗi sinh viên có dữ liệu riêng biệt và được bảo mật bằng mật khẩu trên Cloud.{' '}
        <button id="loginAdminLink" type="button" onClick={onOpenAdmin} className="ml-1 text-primary hover:text-accent underline">
          Quản trị (Admin)
        </button>
      </p>
    </Modal>
  );
}
