import 'server-only';
import type { ProgressRepository } from '../repositories/ProgressRepository';
import type { AuthService } from './AuthService';
import type { ApiResult, ProgressData } from '~/shared/types/api';

export class ProgressService {
  constructor(
    private readonly progress: ProgressRepository,
    private readonly auth: AuthService,
  ) {}

  async save(studentId: string, password: string, payload: ProgressData): Promise<ApiResult> {
    if (!studentId || !password) {
      return { status: 400, body: { ok: false, error: 'Thiếu MSSV hoặc mật khẩu để xác thực khi lưu.' } };
    }
    const verified = await this.auth.verifyPassword(studentId, password);
    if (!verified) {
      return { status: 401, body: { ok: false, error: 'Xác thực thất bại. Vui lòng đăng nhập lại.' } };
    }
    await this.progress.save(studentId, payload);
    return { status: 200, body: { ok: true } };
  }

  async load(studentId: string): Promise<ProgressData | null> {
    const data = await this.progress.find(studentId);
    return data;
  }
}
