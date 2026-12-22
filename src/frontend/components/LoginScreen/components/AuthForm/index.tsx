'use client';

import type { UseAuthResult } from '~/frontend/hooks';
import { createEnterHandler } from '~/frontend/utils';

const TAB_ACTIVE = 'flex-1 py-2 rounded-button text-xs font-semibold bg-surface text-primary shadow-sm';
const TAB_IDLE = 'flex-1 py-2 rounded-button text-xs font-semibold text-text-muted';

interface AuthFormProps {
  auth: UseAuthResult;
  onForgotPassword: () => void;
}

export function AuthForm({ auth, onForgotPassword }: AuthFormProps) {
  const isLogin = auth.mode === 'login';
  const loginTabClass = isLogin ? TAB_ACTIVE : TAB_IDLE;
  const registerTabClass = isLogin ? TAB_IDLE : TAB_ACTIVE;
  const submitLabel = isLogin ? 'Đăng nhập' : 'Đăng ký';
  const errorHiddenClass = auth.errorText === null ? 'hidden ' : '';
  const errorClassName = `${errorHiddenClass}text-xs text-danger font-medium`;
  const logoutHiddenClass = auth.isLogoutVisible ? '' : 'hidden ';
  const logoutClassName = `${logoutHiddenClass}text-xs font-semibold text-danger hover:underline`;

  const credentialsHiddenClass = auth.isOtpStep ? 'hidden ' : '';
  const credentialsClassName = `${credentialsHiddenClass}space-y-3`;
  const otpHiddenClass = auth.isOtpStep ? '' : 'hidden ';
  const otpClassName = `${otpHiddenClass}space-y-3`;
  const submitHandler = auth.isOtpStep ? auth.submitOtp : auth.submit;
  const otpSubmitLabel = 'Xác nhận';
  const buttonLabel = auth.isOtpStep ? otpSubmitLabel : submitLabel;

  const submitOnEnter = createEnterHandler(auth.submit);
  const otpOnEnter = createEnterHandler(auth.submitOtp);

  return (
    <div className="p-6 space-y-4">
      <div className="flex bg-surface-muted p-1 rounded-cell">
        <button id="tabLoginBtn" className={loginTabClass} onClick={() => auth.openModal('login')}>
          Đăng nhập
        </button>
        <button id="tabRegisterBtn" className={registerTabClass} onClick={() => auth.openModal('register')}>
          Đăng ký
        </button>
      </div>
      <div id="authCredentials" className={credentialsClassName}>
        <div>
          <label className="block text-xs font-semibold text-text-muted mb-1">Mã số sinh viên (MSSV)</label>
          <input
            id="authStudentId"
            type="text"
            placeholder="vd: EEACIU24001"
            value={auth.studentIdValue}
            onChange={(event) => auth.setStudentIdValue(event.target.value)}
            onKeyDown={submitOnEnter}
            className="w-full px-3 py-2.5 text-sm rounded-cell border border-border-strong uppercase focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-text-muted mb-1">Mật khẩu (tối thiểu 4 ký tự)</label>
          <input
            id="authPassword"
            type="password"
            placeholder="Nhập mật khẩu..."
            value={auth.passwordValue}
            onChange={(event) => auth.setPasswordValue(event.target.value)}
            onKeyDown={submitOnEnter}
            className="w-full px-3 py-2.5 text-sm rounded-cell border border-border-strong focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
        {!isLogin && (
          <div>
            <label htmlFor="authConfirmPassword" className="block text-xs font-semibold text-text-muted mb-1">
              Nhập lại mật khẩu
            </label>
            <input
              id="authConfirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Nhập lại mật khẩu..."
              value={auth.confirmPasswordValue}
              onChange={(event) => auth.setConfirmPasswordValue(event.target.value)}
              onKeyDown={submitOnEnter}
              className="w-full px-3 py-2.5 text-sm rounded-cell border border-border-strong focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
        )}
        <div className="text-right">
          <button id="forgotPwBtn" type="button" onClick={onForgotPassword} className="text-xs font-medium text-primary hover:text-accent-text hover:underline">
            Quên mật khẩu?
          </button>
        </div>
      </div>
      <div id="authOtpStep" className={otpClassName}>
        <p className="text-xs text-text-muted">
          Đã gửi mã OTP 6 số về email <strong id="authOtpEmail">{auth.otpEmail}</strong>. Mã có hiệu lực trong 10 phút, hãy kiểm tra cả hộp thư Spam.
        </p>
        <div>
          <label className="block text-xs font-semibold text-text-muted mb-1">Mã OTP (6 số trong email)</label>
          <input
            id="authOtpInput"
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="123456"
            value={auth.otpValue}
            onChange={(event) => auth.setOtpValue(event.target.value)}
            onKeyDown={otpOnEnter}
            className="w-full px-3 py-2.5 text-sm rounded-cell border border-border-strong tracking-widest font-bold focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
        <div className="flex items-center justify-between">
          <button id="authOtpBackBtn" type="button" onClick={auth.backToCredentials} className="text-xs font-medium text-primary hover:text-accent-text hover:underline">
            Quay lại
          </button>
          <button
            id="authResendBtn"
            type="button"
            onClick={auth.resend}
            disabled={auth.isResendDisabled}
            className="text-xs font-semibold text-primary hover:text-accent-text hover:underline disabled:opacity-60 disabled:cursor-not-allowed disabled:no-underline"
          >
            {auth.resendLabel}
          </button>
        </div>
      </div>
      <p id="authError" className={errorClassName}>
        {auth.errorText}
      </p>
      <div className="flex items-center justify-between pt-2">
        <button id="authLogoutBtn" onClick={auth.logout} className={logoutClassName}>
          Đăng xuất
        </button>
        <button
          id="authSubmitBtn"
          onClick={submitHandler}
          className="ml-auto px-6 py-2.5 rounded-cell text-xs font-semibold bg-primary hover:bg-primary-hover text-on-primary shadow-sm transition"
        >
          {buttonLabel}
        </button>
      </div>
    </div>
  );
}
