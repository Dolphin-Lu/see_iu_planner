import 'server-only';
import { LOGIN_LOCK_SECONDS, MAX_LOGIN_FAILURES } from '~/backend/config/authConfig';
import { Env } from '~/backend/config/env';
import { auth as authErrors } from '~/backend/constants/errors';
import { AppError } from '~/backend/errors/AppError';
import type { PasswordHasher } from '~/backend/infra/PasswordHasher';
import type { LoginAttemptRepository } from '~/backend/repositories/LoginAttemptRepository';
import type { UserRepository } from '~/backend/repositories/UserRepository';
import type { ProgressRepository } from '~/backend/repositories/ProgressRepository';
import type { ApiResult, AuthRecord, ProgressData, Role, SessionSubject } from '~/shared/types/api';
import type { SessionService } from './SessionService';

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly progress: ProgressRepository,
    private readonly hasher: PasswordHasher,
    private readonly attempts: LoginAttemptRepository,
    private readonly sessions: SessionService,
  ) {}

  async register(studentId: string, password: string, data?: ProgressData): Promise<ApiResult> {
    if (!studentId || password.length < 4) {
      throw new AppError(authErrors.REGISTER_INVALID);
    }
    const existing = await this.users.findAuth(studentId);
    if (existing) {
      throw new AppError(authErrors.studentExists(studentId));
    }
    const passwordHash = this.hasher.hash(password);
    const createdAt = new Date().toISOString();
    const role = this.roleFor(studentId);
    await this.users.saveAuth(studentId, { studentId, passwordHash, role, createdAt, updatedAt: createdAt });
    if (data) {
      const ownData: ProgressData = { ...data, studentId };
      await this.progress.save(studentId, ownData);
    }
    const body = { ok: true, message: 'Đăng ký thành công!', data: data || null };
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
    const role = this.roleFor(studentId);
    await this.syncRole(auth, role);
    const data = await this.progress.find(studentId);
    return { status: 200, body: { ok: true, data: data || null }, session: { studentId, role } };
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

  private async syncRole(auth: AuthRecord, role: Role): Promise<void> {
    const storedRole = auth.role || 'student';
    if (storedRole === role) {
      return;
    }
    const updatedAt = new Date().toISOString();
    await this.users.saveAuth(auth.studentId, { ...auth, role, updatedAt });
  }
}
