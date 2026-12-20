import 'server-only';
import { admin as adminErrors } from '~/backend/constants/errors';
import { AppError } from '~/backend/errors/AppError';
import type { UserRepository } from '~/backend/repositories/UserRepository';
import type { ApiResult } from '~/shared/types/api';
import type { AuthService } from './AuthService';

export class AdminService {
  constructor(
    private readonly users: UserRepository,
    private readonly auth: AuthService,
  ) {}

  async stats(): Promise<ApiResult> {
    const accounts = await this.users.listAccounts();
    const studentIds = accounts.map((account) => account.studentId);
    return { status: 200, body: { ok: true, totalUsers: accounts.length, users: studentIds, accounts } };
  }

  async resetPassword(studentId: string, newPassword: string): Promise<ApiResult> {
    if (!studentId || newPassword.length < 4) {
      throw new AppError(adminErrors.RESET_INVALID);
    }
    const changed = await this.auth.changePassword(studentId, newPassword);
    if (!changed) {
      throw new AppError(adminErrors.accountNotFound(studentId));
    }
    return { status: 200, body: { ok: true, message: `Đã reset mật khẩu cho ${studentId}.` } };
  }
}
