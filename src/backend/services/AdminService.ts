import 'server-only';
import type { UserRepository } from '../repositories/UserRepository';
import type { AuthService } from './AuthService';
import type { ApiResult } from '~/shared/types/api';

export class AdminService {
  constructor(
    private readonly users: UserRepository,
    private readonly auth: AuthService,
    private readonly adminKey: string,
  ) {}

  isValidKey(providedKey: string): boolean {
    return providedKey === this.adminKey;
  }

  forbidden(): ApiResult {
    return { status: 403, body: { ok: false, error: 'Sai mã quản trị (Admin Key).' } };
  }

  async stats(): Promise<ApiResult> {
    const users = await this.users.listUsers();
    const sortedUsers = users.sort();
    return { status: 200, body: { ok: true, totalUsers: users.length, users: sortedUsers } };
  }

  async resetPassword(studentId: string, newPassword: string): Promise<ApiResult> {
    if (!studentId || newPassword.length < 4) {
      return { status: 400, body: { ok: false, error: 'Cần MSSV và mật khẩu mới (>= 4 ký tự).' } };
    }
    const changed = await this.auth.changePassword(studentId, newPassword);
    if (!changed) {
      return { status: 404, body: { ok: false, error: `Chưa tìm thấy tài khoản MSSV ${studentId}.` } };
    }
    return { status: 200, body: { ok: true, message: `Đã reset mật khẩu cho ${studentId}.` } };
  }
}
