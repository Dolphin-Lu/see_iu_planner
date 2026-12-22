import 'server-only';
import type { AdminController } from '~/backend/controllers/AdminController';
import type { AuthController } from '~/backend/controllers/AuthController';
import type { PasswordResetController } from '~/backend/controllers/PasswordResetController';
import type { ProgressController } from '~/backend/controllers/ProgressController';
import { MAX_JSON_BODY_BYTES } from '~/backend/config/extractConfig';
import { request as requestErrors } from '~/backend/constants/errors';
import { AppError } from '~/backend/errors/AppError';
import type { BodyReader } from '~/backend/infra/http/BodyReader';
import type { CorsPolicy } from '~/backend/infra/http/CorsPolicy';
import type { HttpResponder } from '~/backend/infra/http/HttpResponder';
import type { ApiResult, RequestBody } from '~/shared/types/api';

// Giong router Express: chi phan nhanh theo method + ?action= toi dung controller.
export class ProgressRouter {
  constructor(
    private readonly auth: AuthController,
    private readonly passwordReset: PasswordResetController,
    private readonly progress: ProgressController,
    private readonly admin: AdminController,
    private readonly bodies: BodyReader,
    private readonly cors: CorsPolicy,
    private readonly responder: HttpResponder,
  ) {}

  async handle(request: Request): Promise<Response> {
    const result = await this.route(request);
    return this.responder.send(request, result);
  }

  handleOptions(request: Request): Response {
    return this.cors.preflight(request);
  }

  private async route(request: Request): Promise<ApiResult> {
    const method = request.method;
    if (method === 'POST' && !this.cors.isOriginAccepted(request)) {
      throw new AppError(requestErrors.FORBIDDEN_ORIGIN);
    }
    const query = new URL(request.url).searchParams;
    const body = await this.bodies.readJsonLenient(request, MAX_JSON_BODY_BYTES);
    const action = String(query.get('action') || body.action || '');
    if (method === 'GET') {
      return this.routeGet(request, action);
    }
    if (method === 'POST') {
      return this.routePost(request, action, query, body);
    }
    throw new AppError(requestErrors.ACTION_NOT_ALLOWED);
  }

  private async routeGet(request: Request, action: string): Promise<ApiResult> {
    if (action === 'me') {
      return this.auth.me(request);
    }
    if (action === 'admin_stats') {
      return this.admin.stats(request);
    }
    throw new AppError(requestErrors.ACTION_NOT_ALLOWED);
  }

  private async routePost(request: Request, action: string, query: URLSearchParams, body: RequestBody): Promise<ApiResult> {
    if (action === 'register') {
      return this.auth.register(query, body);
    }
    if (action === 'login') {
      return this.auth.login(query, body);
    }
    if (action === 'confirm_register') {
      return this.auth.confirmRegister(query, body);
    }
    if (action === 'verify_email') {
      return this.auth.verifyEmail(query, body);
    }
    if (action === 'resend_otp') {
      return this.auth.resendOtp(query, body);
    }
    if (action === 'refresh') {
      return this.auth.refresh(request);
    }
    if (action === 'logout') {
      return this.auth.logout(request);
    }
    if (action === 'save') {
      return this.progress.save(request, body);
    }
    if (action === 'request_reset') {
      return this.passwordReset.requestReset(query, body);
    }
    if (action === 'confirm_reset') {
      return this.passwordReset.confirmReset(query, body);
    }
    if (action === 'admin_reset_password') {
      return this.admin.resetPassword(request, body);
    }
    throw new AppError(requestErrors.ACTION_NOT_ALLOWED);
  }
}
