import 'server-only';
import { CredentialRules } from '~/backend/infra/http/CredentialRules';
import { RequestFields } from '~/backend/infra/http/RequestFields';
import type { OtpService } from '~/backend/services/OtpService';
import type { ApiResult, RequestBody } from '~/shared/types/api';

// Quen mat khau: xin OTP qua email, xac nhan OTP va dat mat khau moi.
export class PasswordResetController {
  constructor(private readonly otp: OtpService) {}

  async requestReset(query: URLSearchParams, body: RequestBody): Promise<ApiResult> {
    const studentId = RequestFields.readStudentId(query, body);
    CredentialRules.assertStudentId(studentId);
    return this.otp.requestReset(studentId);
  }

  async confirmReset(query: URLSearchParams, body: RequestBody): Promise<ApiResult> {
    const studentId = RequestFields.readStudentId(query, body);
    const otp = RequestFields.readTrimmed(body.otp);
    const newPassword = RequestFields.readTrimmed(body.newPassword);
    CredentialRules.assertStudentId(studentId);
    CredentialRules.assertPassword(newPassword);
    return this.otp.confirmReset(studentId, otp, newPassword);
  }
}
