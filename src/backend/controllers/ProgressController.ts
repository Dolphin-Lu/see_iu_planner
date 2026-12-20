import 'server-only';
import { auth as authErrors } from '~/backend/constants/errors';
import { AppError } from '~/backend/errors/AppError';
import { RequestFields } from '~/backend/infra/http/RequestFields';
import type { RequestAuthenticator } from '~/backend/infra/http/RequestAuthenticator';
import type { ProgressService } from '~/backend/services/ProgressService';
import type { ApiResult, ProgressData, RequestBody } from '~/shared/types/api';

// Luu tien do hoc tap cua chinh nguoi dang nhap.
export class ProgressController {
  constructor(
    private readonly progress: ProgressService,
    private readonly authenticator: RequestAuthenticator,
  ) {}

  async save(request: Request, body: RequestBody): Promise<ApiResult> {
    const subject = await this.authenticator.authenticate(request);
    if (!subject) {
      throw new AppError(authErrors.UNAUTHORIZED);
    }
    const payload = this.readSavePayload(body);
    const claimedFromBody = RequestFields.normalizeId(body.studentId);
    const claimedFromData = RequestFields.normalizeId(payload.studentId);
    return this.progress.save(subject, [claimedFromBody, claimedFromData], payload);
  }

  private readSavePayload(body: RequestBody): ProgressData {
    if (body.data && typeof body.data === 'object') {
      return body.data;
    }
    const { action: _action, password: _password, studentId: _studentId, ...rest } = body;
    return rest;
  }
}
