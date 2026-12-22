import 'server-only';
import { LOGIN_LOCK_SECONDS, MAX_LOGIN_FAILURES } from '~/backend/config/authConfig';
import { Env } from '~/backend/config/env';
import { auth as authErrors } from '~/backend/constants/errors';
import { AppError } from '~/backend/errors/AppError';
import type { PasswordHasher } from '~/backend/infra/PasswordHasher';
import type { LoginAttemptRepository } from '~/backend/repositories/LoginAttemptRepository';
import type { UserRepository } from '~/backend/repositories/UserRepository';
import type { ProgressRepository } from '~/backend/repositories/ProgressRepository';
import type { ApiResult, AuthRecord, OtpPurpose, PendingRegistration, ProgressData, Role, SessionSubject } from '~/shared/types/api';
import type { IssuedOtp, OtpCodeService } from './OtpCodeService';
import type { SessionService } from './SessionService';

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly progress: ProgressRepository,
    private readonly hasher: PasswordHasher,
    private readonly attempts: LoginAttemptRepository,
    private readonly sessions: SessionService,
    private readonly codes: OtpCodeService,
  ) {}

  // Buoc 1: chua tao tai khoan, chi luu ban cho kem OTP va gui mail.
  async register(studentId: string, password: string, data?: ProgressData): Promise<ApiResult> {
    if (!studentId || password.length < 4) {
      throw new AppError(authErrors.REGISTER_INVALID);
    }
    const existing = await this.users.findAuth(studentId);
    if (existing) {
      throw new AppError(authErrors.studentExists(studentId));
    }
    const passwordHash = this.hasher.hash(password);
    const payload: PendingRegistration = { passwordHash, data: data || null };
    const issued = await this.codes.issue(studentId, 'register', { payload, skipIfCooling: true });
    return this.buildOtpStepResult('register', issued);
  }

  // Buoc 2: dung OTP thi moi tao tai khoan, danh dau email da xac nhan, cap phien.
  async confirmRegister(studentId: string, otp: string): Promise<ApiResult> {
    if (!otp) {
      throw new AppError(authErrors.OTP_REQUIRED);
    }
    const record = await this.codes.verify(studentId, 'register', otp);
    const payload = record.payload;
    if (!payload) {
      throw new AppError(authErrors.REGISTER_EXPIRED);
    }
    const existing = await this.users.findAuth(studentId);
    if (existing) {
      throw new AppError(authErrors.studentExists(studentId));
    }
    const createdAt = new Date().toISOString();
    const role = this.roleFor(studentId);
    const passwordHash = payload.passwordHash;
    await this.users.saveAuth(studentId, { studentId, passwordHash, role, createdAt, updatedAt: createdAt, emailVerifiedAt: createdAt });
    if (payload.data) {
      const ownData: ProgressData = { ...payload.data, studentId };
      await this.progress.save(studentId, ownData);
    }
    const body = { ok: true, message: 'Đăng ký thành công!', data: payload.data || null };
    return { status: 200, body, session: { studentId, role } };
  }

  async login(studentId: string, password: string): Promise<ApiResult> {
    if (!studentId || !password) {
      throw new AppError(authErrors.LOGIN_MISSING_FIELDS);
    }
    const auth = await this.users.findAuth(studentId);
    if (!auth) {
      throw new AppError(authErrors.accountNotFound(studentId));
    }
    await this.assertPasswordCorrect(auth, password);
    if (!auth.emailVerifiedAt) {
      const issued = await this.codes.issue(studentId, 'verify', { skipIfCooling: true });
      throw new AppError(authErrors.emailNotVerified(issued.email, issued.retryAfterSeconds));
    }
    return this.openSession(auth);
  }

  // Tai khoan cu chua xac nhan email: dung mat khau + OTP thi danh dau da xac nhan va cap phien.
  async verifyEmail(studentId: string, password: string, otp: string): Promise<ApiResult> {
    if (!studentId || !password) {
      throw new AppError(authErrors.LOGIN_MISSING_FIELDS);
    }
    if (!otp) {
      throw new AppError(authErrors.OTP_REQUIRED);
    }
    const auth = await this.users.findAuth(studentId);
    if (!auth) {
      throw new AppError(authErrors.accountNotFound(studentId));
    }
    await this.assertPasswordCorrect(auth, password);
    await this.codes.verify(studentId, 'verify', otp);
    const verifiedAt = new Date().toISOString();
    const verified: AuthRecord = { ...auth, emailVerifiedAt: verifiedAt, updatedAt: verifiedAt };
    await this.users.saveAuth(studentId, verified);
    return this.openSession(verified);
  }

  // Gui lai ma: 'register' dung ban cho dang ky co san, 'verify' can mat khau dung.
  async resendOtp(studentId: string, purpose: string, password: string): Promise<ApiResult> {
    if (purpose === 'register') {
      return this.resendRegister(studentId);
    }
    if (purpose === 'verify') {
      return this.resendVerify(studentId, password);
    }
    throw new AppError(authErrors.OTP_PURPOSE_INVALID);
  }

  // Dung khi dat lai mat khau qua OTP xong: email nhan duoc ma nen coi nhu da xac nhan.
  async markEmailVerified(studentId: string): Promise<void> {
    const existing = await this.users.findAuth(studentId);
    if (!existing) {
      return;
    }
    if (existing.emailVerifiedAt) {
      return;
    }
    const verifiedAt = new Date().toISOString();
    await this.users.saveAuth(studentId, { ...existing, emailVerifiedAt: verifiedAt, updatedAt: verifiedAt });
  }

  // Role chi den tu bien moi truong ADMIN_STUDENT_IDS, khong co API nao dat role.
  roleFor(studentId: string): Role {
    const adminIds = Env.adminStudentIds;
    if (adminIds.includes(studentId)) {
      return 'admin';
    }
    return 'student';
  }

  // Dung khi cap lai phien: tra null neu tai khoan khong con ton tai.
  async findSessionSubject(studentId: string): Promise<SessionSubject | null> {
    const auth = await this.users.findAuth(studentId);
    if (!auth) {
      return null;
    }
    return { studentId, role: this.roleFor(studentId) };
  }

  // Doi mat khau cho tai khoan da co. Tra false neu khong tim thay tai khoan.
  // Doi mat khau xong thi thu hoi moi refresh token cua MSSV do.
  async changePassword(studentId: string, newPassword: string): Promise<boolean> {
    const existing = await this.users.findAuth(studentId);
    if (!existing) {
      return false;
    }
    const passwordHash = this.hasher.hash(newPassword);
    const resetAt = new Date().toISOString();
    await this.users.saveAuth(studentId, { ...existing, passwordHash, resetAt, updatedAt: resetAt });
    await this.sessions.revokeAll(studentId);
    await this.attempts.clear(studentId);
    return true;
  }

  private async resendRegister(studentId: string): Promise<ApiResult> {
    const pending = await this.codes.peek(studentId, 'register');
    if (!pending || !pending.payload) {
      throw new AppError(authErrors.REGISTER_EXPIRED);
    }
    const issued = await this.codes.issue(studentId, 'register', { payload: pending.payload });
    return this.buildOtpStepResult('register', issued);
  }

  private async resendVerify(studentId: string, password: string): Promise<ApiResult> {
    const auth = await this.users.findAuth(studentId);
    if (!auth) {
      throw new AppError(authErrors.accountNotFound(studentId));
    }
    await this.assertPasswordCorrect(auth, password);
    if (auth.emailVerifiedAt) {
      throw new AppError(authErrors.ALREADY_VERIFIED);
    }
    const issued = await this.codes.issue(studentId, 'verify', {});
    return this.buildOtpStepResult('verify', issued);
  }

  private buildOtpStepResult(purpose: OtpPurpose, issued: IssuedOtp): ApiResult {
    const message = `Đã gửi mã OTP 6 số về ${issued.email}. Hãy kiểm tra hộp thư (cả Spam).`;
    const body = { ok: true, needOtp: true, purpose, email: issued.email, resendAfterSeconds: issued.retryAfterSeconds, message };
    return { status: 200, body };
  }

  // Khoa sau 5 lan sai, ghi lan sai, xoa dem khi dung.
  private async assertPasswordCorrect(auth: AuthRecord, password: string): Promise<void> {
    const studentId = auth.studentId;
    const failureCount = await this.attempts.countFailures(studentId);
    if (failureCount >= MAX_LOGIN_FAILURES) {
      const lockMinutes = LOGIN_LOCK_SECONDS / 60;
      throw new AppError(authErrors.loginTempLocked(lockMinutes));
    }
    const passwordHash = this.hasher.hash(password);
    if (auth.passwordHash !== passwordHash) {
      await this.attempts.recordFailure(studentId);
      throw new AppError(authErrors.WRONG_PASSWORD);
    }
    await this.attempts.clear(studentId);
  }

  private async openSession(auth: AuthRecord): Promise<ApiResult> {
    const studentId = auth.studentId;
    const role = this.roleFor(studentId);
    await this.syncRole(auth, role);
    const data = await this.progress.find(studentId);
    return { status: 200, body: { ok: true, data: data || null }, session: { studentId, role } };
  }

  private async syncRole(auth: AuthRecord, role: Role): Promise<void> {
    const storedRole = auth.role || 'student';
    if (storedRole === role) {
      return;
    }
    const updatedAt = new Date().toISOString();
    await this.users.saveAuth(auth.studentId, { ...auth, role, updatedAt });
  }
}
