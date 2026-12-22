import 'server-only';
import { OTP_RESEND_SECONDS } from '~/backend/config/authConfig';
import { passwordReset as resetErrors } from '~/backend/constants/errors';
import { AppError } from '~/backend/errors/AppError';
import type { UserRepository } from '~/backend/repositories/UserRepository';
import type { AuthService } from './AuthService';
import type { OtpCodeService } from './OtpCodeService';
import type { ApiResult } from '~/shared/types/api';

// Quên mật khẩu: xin OTP (mục đích 'reset') và đặt mật khẩu mới. Đặt lại xong thì email coi như đã xác nhận.
export class OtpService {
  constructor(
    private readonly codes: OtpCodeService,
    private readonly users: UserRepository,
    private readonly auth: AuthService,
  ) {}

  async requestReset(studentId: string): Promise<ApiResult> {
    if (!studentId) {
      throw new AppError(resetErrors.STUDENT_ID_REQUIRED);
    }
    const existing = await this.users.findAuth(studentId);
    if (!existing) {
      throw new AppError(resetErrors.notRegistered(studentId));
    }
    const issued = await this.codes.issue(studentId, 'reset', {});
    const message = `Đã gửi mã OTP 6 số về ${issued.email}. Hãy kiểm tra hộp thư (cả Spam).`;
    const body = { ok: true, message, email: issued.email, resendAfterSeconds: OTP_RESEND_SECONDS };
    return { status: 200, body };
  }

  async confirmReset(studentId: string, otp: string, newPassword: string): Promise<ApiResult> {
    if (!studentId || !otp || newPassword.length < 4) {
      throw new AppError(resetErrors.CONFIRM_INVALID);
    }
    await this.codes.verify(studentId, 'reset', otp);
    const changed = await this.auth.changePassword(studentId, newPassword);
    if (!changed) {
      throw new AppError(resetErrors.accountNotFound(studentId));
    }
    await this.auth.markEmailVerified(studentId);
    const message = `Đặt lại mật khẩu thành công cho ${studentId}! Bạn có thể đăng nhập ngay.`;
    return { status: 200, body: { ok: true, message } };
  }
}
