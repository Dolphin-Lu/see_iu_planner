import 'server-only';
import { admin as adminErrors, auth as authErrors } from '~/backend/constants/errors';
import { AppError } from '~/backend/errors/AppError';
import { CredentialRules } from '~/backend/infra/http/CredentialRules';
import { RequestFields } from '~/backend/infra/http/RequestFields';
import type { RequestAuthenticator } from '~/backend/infra/http/RequestAuthenticator';
import type { AdminService } from '~/backend/services/AdminService';
import type { ApiResult, RequestBody } from '~/shared/types/api';

// Chuc nang quan tri: chi tai khoan role admin moi goi duoc.
export class AdminController {
  constructor(
    private readonly admin: AdminService,
    private readonly authenticator: RequestAuthenticator,
  ) {}

  async stats(request: Request): Promise<ApiResult> {
    await this.requireAdmin(request);
    return this.admin.stats();
  }

  async resetPassword(request: Request, body: RequestBody): Promise<ApiResult> {
    await this.requireAdmin(request);
    const studentId = RequestFields.normalizeId(body.studentId);
    const newPassword = RequestFields.readTrimmed(body.newPassword);
    CredentialRules.assertStudentId(studentId);
    CredentialRules.assertPassword(newPassword);
    return this.admin.resetPassword(studentId, newPassword);
  }

  // Nem loi 401/403 neu khong phai admin.
  private async requireAdmin(request: Request): Promise<void> {
    const subject = await this.authenticator.authenticate(request);
    if (!subject) {
      throw new AppError(authErrors.UNAUTHORIZED);
    }
    if (subject.role !== 'admin') {
      throw new AppError(adminErrors.FORBIDDEN);
    }
  }
}
