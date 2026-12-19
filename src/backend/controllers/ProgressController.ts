import 'server-only';
import { Env } from '../config/env';
import { PasswordHasher } from '../infra/PasswordHasher';
import { ResendMailer } from '../infra/ResendMailer';
import { OtpRepository } from '../repositories/OtpRepository';
import { ProgressRepository } from '../repositories/ProgressRepository';
import { UserRepository } from '../repositories/UserRepository';
import { AdminService } from '../services/AdminService';
import { AuthService } from '../services/AuthService';
import { OtpService } from '../services/OtpService';
import { ProgressService } from '../services/ProgressService';
import type { ApiResult, ProgressData, RequestBody } from '~/shared/types/api';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export class ProgressController {
  constructor(
    private readonly auth: AuthService,
    private readonly progress: ProgressService,
    private readonly otp: OtpService,
    private readonly admin: AdminService,
  ) {}

  static create(): ProgressController {
    const store = Env.getStore();
    const hasher = new PasswordHasher();
    const users = new UserRepository(store);
    const progressRepo = new ProgressRepository(store);
    const otpRepo = new OtpRepository(store);
    const mailer = new ResendMailer(Env.resendApiKey, Env.resendFromEmail);
    const auth = new AuthService(users, progressRepo, hasher);
    const progress = new ProgressService(progressRepo, auth);
    const otp = new OtpService(otpRepo, users, mailer, auth);
    const admin = new AdminService(users, auth, Env.adminSecret);
    return new ProgressController(auth, progress, otp, admin);
  }

  handleOptions(): Response {
    return new Response(null, { status: 200, headers: CORS_HEADERS });
  }

  async handle(request: Request): Promise<Response> {
    try {
      const result = await this.route(request);
      return this.toResponse(result);
    } catch (err) {
      const message = this.errorMessage(err);
      return this.toResponse({ status: 500, body: { ok: false, error: message } });
    }
  }

  private async route(request: Request): Promise<ApiResult> {
    const method = request.method;
    const query = new URL(request.url).searchParams;
    const body = await this.readBody(request);
    const action = String(query.get('action') || body.action || '');
    const rawStudentId = String(query.get('studentId') || body.studentId || '');
    const trimmedStudentId = rawStudentId.trim();
    const studentId = trimmedStudentId.toUpperCase();

    if (action === 'admin_stats' || action === 'admin_reset_password') {
      const providedKey = String(query.get('adminKey') || body.adminKey || '');
      return this.handleAdmin(action, providedKey, studentId, body);
    }
    if (method === 'POST' && action === 'register') {
      return this.auth.register(studentId, String(body.password || ''), body.data);
    }
    if (method === 'POST' && action === 'login') {
      return this.auth.login(studentId, String(body.password || ''));
    }
    if (method === 'POST' && (action === 'save' || !action)) {
      const payload: ProgressData = body.data || body;
      return this.progress.save(studentId, String(body.password || ''), payload);
    }
    if (method === 'POST' && action === 'request_reset') {
      return this.otp.requestReset(studentId);
    }
    if (method === 'POST' && action === 'confirm_reset') {
      const otp = String(body.otp || '').trim();
      const newPassword = String(body.newPassword || '').trim();
      return this.otp.confirmReset(studentId, otp, newPassword);
    }
    return { status: 405, body: { ok: false, error: 'Method or action not allowed' } };
  }

  private async handleAdmin(
    action: string,
    providedKey: string,
    studentId: string,
    body: RequestBody,
  ): Promise<ApiResult> {
    if (!this.admin.isValidKey(providedKey)) {
      return this.admin.forbidden();
    }
    if (action === 'admin_stats') {
      return this.admin.stats();
    }
    const newPassword = String(body.newPassword || '').trim();
    return this.admin.resetPassword(studentId, newPassword);
  }

  private async readBody(request: Request): Promise<RequestBody> {
    const text = await request.text();
    if (!text) {
      return {};
    }
    const parsed: unknown = JSON.parse(text);
    if (parsed && typeof parsed === 'object') {
      return parsed as RequestBody;
    }
    return {};
  }

  private errorMessage(err: unknown): string {
    if (err instanceof Error) {
      return err.message;
    }
    return String(err);
  }

  private toResponse(result: ApiResult): Response {
    return Response.json(result.body, { status: result.status, headers: CORS_HEADERS });
  }
}
