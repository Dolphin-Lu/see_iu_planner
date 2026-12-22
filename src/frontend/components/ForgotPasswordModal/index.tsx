'use client';

import { MessageText, Modal } from '~/frontend/components/ui';
import { MODAL_CLOSE_BUTTON_CLASS, MODAL_HEADER_CLASS, MODAL_PANEL_CLASS } from '~/frontend/constants';
import { useEscapeToClose } from '~/frontend/hooks';
import type { UseForgotPasswordResult } from '~/frontend/hooks';
import { createEnterHandler } from '~/frontend/utils';

interface ForgotPasswordModalProps {
  forgot: UseForgotPasswordResult;
}

export function ForgotPasswordModal({ forgot }: ForgotPasswordModalProps) {
  const step2HiddenClass = forgot.isStep2Visible ? '' : 'hidden ';
  const step2ClassName = `${step2HiddenClass}space-y-3 pt-2 border-t border-border`;

  const sendOtpOnEnter = createEnterHandler(forgot.sendOtp);
  const confirmOnEnter = createEnterHandler(forgot.confirmReset);

  useEscapeToClose(forgot.isOpen, forgot.close);

  return (
    <Modal id="forgotModal" isOpen={forgot.isOpen} panelClassName={MODAL_PANEL_CLASS}>
      <div className={MODAL_HEADER_CLASS}>
        <h3 className="text-base font-bold">Đặt lại mật khẩu qua Email trường</h3>
        <button id="closeForgotModalBtn" onClick={forgot.close} className={MODAL_CLOSE_BUTTON_CLASS}>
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
              className="flex-1 px-3 py-2 text-xs rounded-cell border border-border-strong uppercase focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <button
              id="sendOtpBtn"
              onClick={forgot.sendOtp}
              disabled={forgot.isSendDisabled}
              className="px-3 py-2 rounded-cell text-xs font-semibold bg-primary hover:bg-primary-hover text-on-primary shrink-0 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {forgot.sendLabel}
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
              className="w-full px-3 py-2 text-xs rounded-cell border border-border-strong tracking-widest font-bold focus:outline-none focus:ring-2 focus:ring-accent"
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
              className="w-full px-3 py-2 text-xs rounded-cell border border-border-strong focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
          <div>
            <label htmlFor="forgotConfirmPwInput" className="block text-xs font-semibold text-text-muted mb-1">
              Nhập lại mật khẩu mới
            </label>
            <input
              id="forgotConfirmPwInput"
              type="password"
              autoComplete="new-password"
              placeholder="Nhập lại mật khẩu mới..."
              value={forgot.confirmPassword}
              onChange={(event) => forgot.setConfirmPassword(event.target.value)}
              onKeyDown={confirmOnEnter}
              className="w-full px-3 py-2 text-xs rounded-cell border border-border-strong focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
          <button id="confirmResetBtn" onClick={forgot.confirmReset} className="w-full py-2.5 rounded-cell text-xs font-semibold bg-success hover:opacity-90 text-on-primary">
            Xác nhận đổi mật khẩu
          </button>
        </div>
        <MessageText id="forgotMsg" message={forgot.message} />
      </div>
    </Modal>
  );
}
