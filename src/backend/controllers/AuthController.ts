import 'server-only';
import { auth as authErrors } from '~/backend/constants/errors';
import { AppError } from '~/backend/errors/AppError';
import type { CookieJar } from '~/backend/infra/http/CookieJar';
import { CredentialRules } from '~/backend/infra/http/CredentialRules';
import { RequestFields } from '~/backend/infra/http/RequestFields';
import type { RequestAuthenticator } from '~/backend/infra/http/RequestAuthenticator';
import type { AuthService } from '~/backend/services/AuthService';
import type { SessionService } from '~/backend/services/SessionService';
import type { ApiResult, RequestBody } from '~/shared/types/api';

// Dang ky, dang nhap, dang xuat, cap lai phien, xem phien hien tai.
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly sessions: SessionService,
    private readonly cookies: CookieJar,
    private readonly authenticator: RequestAuthenticator,
  ) {}

  async register(query: URLSearchParams, body: RequestBody): Promise<ApiResult> {
    const studentId = RequestFields.readStudentId(query, body);
    const password = RequestFields.readText(body.password);
    CredentialRules.assertStudentId(studentId);
    CredentialRules.assertPassword(password);
    return this.auth.register(studentId, password, body.data);
  }

  async login(query: URLSearchParams, body: RequestBody): Promise<ApiResult> {
    const studentId = RequestFields.readStudentId(query, body);
    const password = RequestFields.readText(body.password);
    CredentialRules.assertStudentId(studentId);
    CredentialRules.assertPassword(password);
    return this.auth.login(studentId, password);
  }

  async confirmRegister(query: URLSearchParams, body: RequestBody): Promise<ApiResult> {
    const studentId = RequestFields.readStudentId(query, body);
    const otp = RequestFields.readTrimmed(body.otp);
    CredentialRules.assertStudentId(studentId);
    return this.auth.confirmRegister(studentId, otp);
  }

  async verifyEmail(query: URLSearchParams, body: RequestBody): Promise<ApiResult> {
    const studentId = RequestFields.readStudentId(query, body);
    const password = RequestFields.readText(body.password);
    const otp = RequestFields.readTrimmed(body.otp);
    CredentialRules.assertStudentId(studentId);
    CredentialRules.assertPassword(password);
    return this.auth.verifyEmail(studentId, password, otp);
  }

  async resendOtp(query: URLSearchParams, body: RequestBody): Promise<ApiResult> {
    const studentId = RequestFields.readStudentId(query, body);
    const password = RequestFields.readText(body.password);
    const purpose = RequestFields.readTrimmed(body.purpose);
    CredentialRules.assertStudentId(studentId);
    CredentialRules.assertPassword(password);
    return this.auth.resendOtp(studentId, purpose, password);
  }

  async me(request: Request): Promise<ApiResult> {
    const subject = await this.authenticator.authenticate(request);
    if (!subject) {
      throw new AppError(authErrors.UNAUTHORIZED);
    }
    return { status: 200, body: { ok: true, studentId: subject.studentId, role: subject.role } };
  }

  async refresh(request: Request): Promise<ApiResult> {
    const refreshToken = this.cookies.readRefreshToken(request.headers.get('cookie'));
    const studentId = await this.sessions.consumeRefreshToken(refreshToken);
    if (!studentId) {
      throw new AppError(authErrors.REFRESH_REJECTED);
    }
    const subject = await this.auth.findSessionSubject(studentId);
    if (!subject) {
      await this.sessions.revokeAll(studentId);
      throw new AppError(authErrors.REFRESH_REJECTED);
    }
    return { status: 200, body: { ok: true }, session: subject };
  }

  async logout(request: Request): Promise<ApiResult> {
    const refreshToken = this.cookies.readRefreshToken(request.headers.get('cookie'));
    await this.sessions.revokeRefreshToken(refreshToken);
    return { status: 200, body: { ok: true }, clearSession: true };
  }
}
