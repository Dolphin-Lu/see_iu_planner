import 'server-only';
import type { OtpRepository } from '../repositories/OtpRepository';
import type { UserRepository } from '../repositories/UserRepository';
import type { ResendMailer } from '../infra/ResendMailer';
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
      return this.fail(400, 'Vui lòng nhập MSSV.');
    }
    const existing = await this.users.findAuth(studentId);
    if (!existing) {
      return this.fail(404, `MSSV ${studentId} chưa đăng ký tài khoản.`);
    }
    const otp = this.generateOtp();
    const email = `${studentId.toLowerCase()}@student.hcmiu.edu.vn`;
    await this.otps.save(studentId, { otp, email });
    if (!this.mailer.isConfigured()) {
      return this.fail(500, 'Chưa cấu hình RESEND_API_KEY trên Vercel để gửi email tự động.');
    }
    const mailResult = await this.mailer.sendOtp(email, studentId, otp);
    if (!mailResult.ok) {
      return this.fail(500, `Không gửi được email OTP: ${mailResult.errorText}`);
    }
    const message = `Đã gửi mã OTP 6 số về ${email}. Hãy kiểm tra hộp thư (cả Spam).`;
    return { status: 200, body: { ok: true, message } };
  }

  async confirmReset(studentId: string, otp: string, newPassword: string): Promise<ApiResult> {
    if (!studentId || !otp || newPassword.length < 4) {
      return this.fail(400, 'Vui lòng nhập đầy đủ MSSV, mã OTP và mật khẩu mới (>= 4 ký tự).');
    }
    const otpRecord = await this.otps.find(studentId);
    if (!otpRecord || String(otpRecord.otp) !== otp) {
      return this.fail(400, 'Mã OTP không đúng hoặc đã hết hạn (10 phút).');
    }
    const changed = await this.auth.changePassword(studentId, newPassword);
    if (!changed) {
      return this.fail(404, `Không tìm thấy tài khoản ${studentId}.`);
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

  private fail(status: number, error: string): ApiResult {
    return { status, body: { ok: false, error } };
  }
}
