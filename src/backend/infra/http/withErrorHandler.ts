import 'server-only';
import { CLEAR_SESSION_CODES } from '~/backend/constants/errors';
import { CookieJar } from '~/backend/infra/http/CookieJar';
import { CorsPolicy } from '~/backend/infra/http/CorsPolicy';
import { resolveError } from '~/backend/infra/http/resolveError';

export type RouteHandler = (request: Request) => Promise<Response>;

// Ham boc route handler (Next khong co middleware loi): bat loi -> resolveError -> Response JSON.
// Body: { ok: false, error, code } (+ details neu co). Log chi ghi ma ngan va ten loi cho loi 5xx.
export function withErrorHandler(handler: RouteHandler): RouteHandler {
  const cors = new CorsPolicy();
  const cookies = new CookieJar();
  return async (request: Request): Promise<Response> => {
    try {
      return await handler(request);
    } catch (err) {
      const resolved = resolveError(err);
      if (resolved.statusCode >= 500) {
        const errorName = err instanceof Error ? err.constructor.name : typeof err;
        console.error(`[SEE-IU] ${resolved.code} ${errorName}`);
      }
      const headers = new Headers();
      headers.set('Cache-Control', 'no-store');
      cors.applyTo(headers, request);
      if (CLEAR_SESSION_CODES.includes(resolved.code)) {
        headers.append('Set-Cookie', cookies.clearAccessCookie());
        headers.append('Set-Cookie', cookies.clearRefreshCookie());
      }
      const body: Record<string, unknown> = { ok: false, error: resolved.message, code: resolved.code };
      if (resolved.details !== undefined) {
        body.details = resolved.details;
      }
      return Response.json(body, { status: resolved.statusCode, headers });
    }
  };
}
