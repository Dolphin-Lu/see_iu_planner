import 'server-only';
import type { CookieJar } from '~/backend/infra/http/CookieJar';
import type { CorsPolicy } from '~/backend/infra/http/CorsPolicy';
import type { SessionService } from '~/backend/services/SessionService';
import type { SessionSubject } from '~/shared/types/api';

export interface HttpResult {
  status: number;
  body: object;
  session?: SessionSubject;
  clearSession?: boolean;
}

// Doi ket qua nghiep vu thanh Response: Cache-Control, cookie phien, header CORS.
export class HttpResponder {
  constructor(
    private readonly sessions: SessionService,
    private readonly cookies: CookieJar,
    private readonly cors: CorsPolicy,
  ) {}

  async send(request: Request, result: HttpResult): Promise<Response> {
    const headers = this.baseHeaders(request);
    if (result.session) {
      const tokens = await this.sessions.issue(result.session);
      headers.append('Set-Cookie', this.cookies.accessCookie(tokens.accessToken));
      headers.append('Set-Cookie', this.cookies.refreshCookie(tokens.refreshToken));
    }
    if (result.clearSession) {
      headers.append('Set-Cookie', this.cookies.clearAccessCookie());
      headers.append('Set-Cookie', this.cookies.clearRefreshCookie());
    }
    return Response.json(result.body, { status: result.status, headers });
  }

  private baseHeaders(request: Request): Headers {
    const headers = new Headers();
    headers.set('Cache-Control', 'no-store');
    this.cors.applyTo(headers, request);
    return headers;
  }
}
