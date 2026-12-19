'use client';

import { MessageText } from '~/components/ui/MessageText';
import { Modal } from '~/components/ui/Modal';
import { KeyboardShortcuts } from '~/lib/KeyboardShortcuts';
import { useEscapeToClose } from '~/lib/useEscapeToClose';
import type { UseForgotPasswordResult } from '../hooks/useForgotPassword';

const PANEL_CLASS = 'bg-surface rounded-2xl max-w-md w-full shadow-2xl border border-border overflow-hidden';

interface ForgotPasswordModalProps {
  forgot: UseForgotPasswordResult;
}

export function ForgotPasswordModal({ forgot }: ForgotPasswordModalProps) {
  const step2HiddenClass = forgot.isStep2Visible ? '' : 'hidden ';
  const step2ClassName = `${step2HiddenClass}space-y-3 pt-2 border-t border-border`;

  const sendOtpOnEnter = KeyboardShortcuts.onEnter(forgot.sendOtp);
  const confirmOnEnter = KeyboardShortcuts.onEnter(forgot.confirmReset);

  useEscapeToClose(forgot.isOpen, forgot.close);

  return (
    <Modal id="forgotModal" isOpen={forgot.isOpen} panelClassName={PANEL_CLASS}>
      <div className="bg-primary text-on-primary px-6 py-4 flex items-center justify-between">
        <h3 className="text-base font-bold">Đặt lại mật khẩu qua Email trường</h3>
        <button id="closeForgotModalBtn" onClick={forgot.close} className="p-1 rounded-lg hover:bg-on-primary/10 text-on-primary-muted hover:text-on-primary">
          ✕
        </button>
      </div>
      <div className="p-6 space-y-4 text-sm">
        <p className="text-xs text-text-muted">
          Hệ thống sẽ gửi mã OTP 6 số về email <strong>{'<MSSV>'}@student.hcmiu.edu.vn</strong>. Mã có hiệu lực trong 10 phút.
        </p>
        <div>
          <label className="block text-xs font-semibold text-text-muted mb-1">Mã số sinh viên (MSSV)</label>
          <div className="flex gap-2">
            <input
              id="forgotStudentId"
              type="text"
              placeholder="vd: EEACIU24001"
              value={forgot.studentId}
              onChange={(event) => forgot.setStudentId(event.target.value)}
              onKeyDown={sendOtpOnEnter}
              className="flex-1 px-3 py-2 text-xs rounded-xl border border-border-strong uppercase focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <button id="sendOtpBtn" onClick={forgot.sendOtp} className="px-3 py-2 rounded-xl text-xs font-semibold bg-primary hover:bg-primary-hover text-on-primary shrink-0">
              Gửi mã OTP
            </button>
          </div>
        </div>
        <div id="otpStep2" className={step2ClassName}>
          <div>
            <label className="block text-xs font-semibold text-text-muted mb-1">Mã OTP (6 số trong email)</label>
            <input
              id="forgotOtpInput"
              type="text"
              maxLength={6}
              placeholder="123456"
              value={forgot.otp}
              onChange={(event) => forgot.setOtp(event.target.value)}
              onKeyDown={confirmOnEnter}
              className="w-full px-3 py-2 text-xs rounded-xl border border-border-strong tracking-widest font-bold focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-muted mb-1">Mật khẩu mới (tối thiểu 4 ký tự)</label>
            <input
              id="forgotNewPwInput"
              type="password"
              placeholder="Nhập mật khẩu mới..."
              value={forgot.newPassword}
              onChange={(event) => forgot.setNewPassword(event.target.value)}
              onKeyDown={confirmOnEnter}
              className="w-full px-3 py-2 text-xs rounded-xl border border-border-strong focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
          <button id="confirmResetBtn" onClick={forgot.confirmReset} className="w-full py-2.5 rounded-xl text-xs font-semibold bg-success hover:opacity-90 text-on-accent">
            Xác nhận đổi mật khẩu
          </button>
        </div>
        <MessageText id="forgotMsg" message={forgot.message} />
      </div>
    </Modal>
  );
}
