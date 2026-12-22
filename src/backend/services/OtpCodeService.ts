import 'server-only';
import { randomInt, timingSafeEqual } from 'node:crypto';
import { OTP_MAX_ATTEMPTS, OTP_RESEND_SECONDS } from '~/backend/config/authConfig';
import { otp as otpErrors } from '~/backend/constants/errors';
import { AppError } from '~/backend/errors/AppError';
import type { BrevoMailer } from '~/backend/infra/BrevoMailer';
import { StudentEmail } from '~/backend/infra/StudentEmail';
import type { OtpRepository } from '~/backend/repositories/OtpRepository';
import type { OtpPurpose, OtpRecord, PendingRegistration } from '~/shared/types/api';

export interface IssueOptions {
  // Bản đăng ký chờ (chỉ dùng cho mục đích 'register').
  payload?: PendingRegistration;
  // true: đang trong 60 giây thì không gửi lại, trả về số giây còn chờ thay vì báo lỗi.
  skipIfCooling?: boolean;
}

export interface IssuedOtp {
  email: string;
  retryAfterSeconds: number;
}

// Sinh, gửi và kiểm OTP cho mọi mục đích: crypto, giới hạn 5 lần thử, chờ 60 giây giữa hai lần gửi.
export class OtpCodeService {
  constructor(
    private readonly otps: OtpRepository,
    private readonly mailer: BrevoMailer,
    private readonly isLocal: boolean,
  ) {}

  async issue(studentId: string, purpose: OtpPurpose, options: IssueOptions): Promise<IssuedOtp> {
    const email = StudentEmail.forStudent(studentId);
    const existing = await this.otps.find(studentId, purpose);
    if (existing) {
      const waitSeconds = this.secondsUntilResend(existing);
      if (waitSeconds > 0) {
        return this.handleCooling(studentId, purpose, existing, options, waitSeconds);
      }
    }
    const code = this.generateCode();
    await this.deliver(email, studentId, code, purpose);
    const sentAt = new Date().toISOString();
    const record: OtpRecord = { code, email, sentAt, attempts: 0 };
    if (options.payload) {
      record.payload = options.payload;
    }
    await this.otps.save(studentId, purpose, record);
    return { email, retryAfterSeconds: OTP_RESEND_SECONDS };
  }

  // Xem bản ghi hiện có (để gửi lại mã đăng ký mà không bắt nhập lại mật khẩu).
  async peek(studentId: string, purpose: OtpPurpose): Promise<OtpRecord | null> {
    return this.otps.find(studentId, purpose);
  }

  // Mỗi lần gọi tính một lần thử (tăng trước khi so, nguyên tử). Đúng mã thì xóa mã và trả bản ghi.
  async verify(studentId: string, purpose: OtpPurpose, code: string): Promise<OtpRecord> {
    const record = await this.otps.find(studentId, purpose);
    if (!record) {
      throw new AppError(otpErrors.NO_ACTIVE_CODE);
    }
    const attempts = await this.otps.bumpAttempts(studentId, purpose);
    if (attempts === 0) {
      throw new AppError(otpErrors.NO_ACTIVE_CODE);
    }
    if (attempts > OTP_MAX_ATTEMPTS) {
      throw new AppError(otpErrors.ATTEMPTS_EXCEEDED);
    }
    const isMatch = this.isSameCode(record.code, code);
    if (isMatch) {
      await this.otps.remove(studentId, purpose);
      return record;
    }
    if (attempts >= OTP_MAX_ATTEMPTS) {
      throw new AppError(otpErrors.ATTEMPTS_EXCEEDED);
    }
    const remaining = OTP_MAX_ATTEMPTS - attempts;
    throw new AppError(otpErrors.wrong(remaining));
  }

  async discard(studentId: string, purpose: OtpPurpose): Promise<void> {
    await this.otps.remove(studentId, purpose);
  }

  private async handleCooling(
    studentId: string,
    purpose: OtpPurpose,
    existing: OtpRecord,
    options: IssueOptions,
    waitSeconds: number,
  ): Promise<IssuedOtp> {
    if (!options.skipIfCooling) {
      throw new AppError(otpErrors.cooldown(waitSeconds));
    }
    if (options.payload) {
      const refreshed: OtpRecord = { ...existing, payload: options.payload };
      await this.otps.save(studentId, purpose, refreshed);
    }
    return { email: existing.email, retryAfterSeconds: waitSeconds };
  }

  private async deliver(email: string, studentId: string, code: string, purpose: OtpPurpose): Promise<void> {
    if (this.isLocal) {
      console.info(`[SEE-IU][DEV OTP] ${purpose} ${studentId} ${email} => ${code}`);
    }
    if (!this.mailer.isConfigured()) {
      if (this.isLocal) {
        return;
      }
      throw new AppError(otpErrors.MAIL_NOT_CONFIGURED);
    }
    const mailResult = await this.mailer.sendOtp(email, studentId, code, purpose);
    if (mailResult.ok) {
      return;
    }
    if (this.isLocal) {
      console.warn(`[SEE-IU][DEV OTP] Gửi mail thất bại, dùng mã in ở console: ${mailResult.errorText}`);
      return;
    }
    throw new AppError(otpErrors.mailFailed(mailResult.errorText));
  }

  private secondsUntilResend(record: OtpRecord): number {
    const sentAtMs = Date.parse(record.sentAt);
    const elapsedMs = Date.now() - sentAtMs;
    const remainingMs = OTP_RESEND_SECONDS * 1000 - elapsedMs;
    if (remainingMs <= 0) {
      return 0;
    }
    return Math.ceil(remainingMs / 1000);
  }

  private generateCode(): string {
    const value = randomInt(100000, 1000000);
    return String(value);
  }

  private isSameCode(expected: string, given: string): boolean {
    const expectedBytes = Buffer.from(expected);
    const givenBytes = Buffer.from(given);
    if (expectedBytes.length !== givenBytes.length) {
      return false;
    }
    return timingSafeEqual(expectedBytes, givenBytes);
  }
}
