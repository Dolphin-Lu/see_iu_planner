import 'server-only';
import { passwordReset as resetErrors } from '~/backend/constants/errors';
import { AppError } from '~/backend/errors/AppError';
import type { OtpRepository } from '~/backend/repositories/OtpRepository';
import type { UserRepository } from '~/backend/repositories/UserRepository';
import type { ResendMailer } from '~/backend/infra/ResendMailer';
import type { AuthService } from './AuthService';
import type { ApiResult } from '~/shared/types/api';

export class OtpService {
  constructor(
    private readonly otps: OtpRepository,
    private readonly users: UserRepository,
    private readonly mailer: ResendMailer,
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
    const otp = this.generateOtp();
    const email = `${studentId.toLowerCase()}@student.hcmiu.edu.vn`;
    await this.otps.save(studentId, { otp, email });
    if (!this.mailer.isConfigured()) {
      throw new AppError(resetErrors.MAIL_NOT_CONFIGURED);
    }
    const mailResult = await this.mailer.sendOtp(email, studentId, otp);
    if (!mailResult.ok) {
      throw new AppError(resetErrors.mailFailed(mailResult.errorText));
    }
    const message = `Đã gửi mã OTP 6 số về ${email}. Hãy kiểm tra hộp thư (cả Spam).`;
    return { status: 200, body: { ok: true, message } };
  }

  async confirmReset(studentId: string, otp: string, newPassword: string): Promise<ApiResult> {
    if (!studentId || !otp || newPassword.length < 4) {
      throw new AppError(resetErrors.CONFIRM_INVALID);
    }
    const otpRecord = await this.otps.find(studentId);
    if (!otpRecord || String(otpRecord.otp) !== otp) {
      throw new AppError(resetErrors.OTP_WRONG);
    }
    const changed = await this.auth.changePassword(studentId, newPassword);
    if (!changed) {
      throw new AppError(resetErrors.accountNotFound(studentId));
    }
    await this.otps.remove(studentId);
    const message = `Đặt lại mật khẩu thành công cho ${studentId}! Bạn có thể đăng nhập ngay.`;
    return { status: 200, body: { ok: true, message } };
  }

  // Math.random giu nguyen nhu code cu (loi bao mat da biet, chua sua).
  private generateOtp(): string {
    const randomNumber = Math.floor(100000 + Math.random() * 900000);
    return String(randomNumber);
  }
}
