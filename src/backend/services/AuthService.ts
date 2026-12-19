import 'server-only';
import type { PasswordHasher } from '../infra/PasswordHasher';
import type { UserRepository } from '../repositories/UserRepository';
import type { ProgressRepository } from '../repositories/ProgressRepository';
import type { ApiResult, ProgressData } from '~/shared/types/api';

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly progress: ProgressRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  async register(studentId: string, password: string, data?: ProgressData): Promise<ApiResult> {
    if (!studentId || password.length < 4) {
      return this.fail(400, 'MSSV không được trống và mật khẩu tối thiểu 4 ký tự.');
    }
    const existing = await this.users.findAuth(studentId);
    if (existing) {
      return this.fail(409, `MSSV ${studentId} đã được đăng ký. Vui lòng chọn Đăng nhập.`);
    }
    const passwordHash = this.hasher.hash(password);
    const createdAt = new Date().toISOString();
    await this.users.saveAuth(studentId, { studentId, passwordHash, createdAt });
    await this.users.addUser(studentId);
    if (data) {
      await this.progress.save(studentId, data);
    }
    return { status: 200, body: { ok: true, message: 'Đăng ký thành công!', data: data || null } };
  }

  async login(studentId: string, password: string): Promise<ApiResult> {
    if (!studentId || !password) {
      return this.fail(400, 'Vui lòng nhập đầy đủ MSSV và mật khẩu.');
    }
    const auth = await this.users.findAuth(studentId);
    if (!auth) {
      return this.fail(404, `MSSV ${studentId} chưa có tài khoản. Hãy bấm tab Đăng ký.`);
    }
    const passwordHash = this.hasher.hash(password);
    if (auth.passwordHash !== passwordHash) {
      return this.fail(401, 'Mật khẩu không chính xác.');
    }
    const data = await this.progress.find(studentId);
    return { status: 200, body: { ok: true, data: data || null } };
  }

  async verifyPassword(studentId: string, password: string): Promise<boolean> {
    const auth = await this.users.findAuth(studentId);
    if (!auth) {
      return false;
    }
    const passwordHash = this.hasher.hash(password);
    return auth.passwordHash === passwordHash;
  }

  // Doi mat khau cho tai khoan da co. Tra false neu khong tim thay tai khoan.
  async changePassword(studentId: string, newPassword: string): Promise<boolean> {
    const existing = await this.users.findAuth(studentId);
    if (!existing) {
      return false;
    }
    const passwordHash = this.hasher.hash(newPassword);
    const resetAt = new Date().toISOString();
    await this.users.saveAuth(studentId, { ...existing, passwordHash, resetAt });
    return true;
  }

  private fail(status: number, error: string): ApiResult {
    return { status, body: { ok: false, error } };
  }
}
