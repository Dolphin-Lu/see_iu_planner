import 'server-only';
import { CorsConfig } from '~/backend/config/corsConfig';

// Mot chinh sach Origin/CORS duy nhat cho moi API.
export class CorsPolicy {
  // Dung cho POST (chong CSRF): khong co Origin thi cho qua; co thi phai cung host hoac nam trong danh sach.
  isOriginAccepted(request: Request): boolean {
    const origin = request.headers.get('origin');
    if (!origin) {
      return true;
    }
    if (this.isSameHost(origin, request)) {
      return true;
    }
    return this.isListed(origin);
  }

  // Preflight: chi tra header CORS khi origin khac host va nam trong danh sach.
  preflight(request: Request): Response {
    const headers = new Headers();
    const allowedOrigin = this.readCrossOrigin(request);
    if (allowedOrigin) {
      this.writeOriginHeaders(headers, allowedOrigin);
      headers.set('Access-Control-Allow-Methods', CorsConfig.allowedMethods);
      headers.set('Access-Control-Allow-Headers', CorsConfig.allowedHeaders);
      headers.set('Access-Control-Max-Age', String(CorsConfig.maxAgeSeconds));
    }
    return new Response(null, { status: 204, headers });
  }

  // Them header CORS vao response thuc te khi origin duoc phep va khac host.
  applyTo(headers: Headers, request: Request): void {
    const allowedOrigin = this.readCrossOrigin(request);
    if (!allowedOrigin) {
      return;
    }
    this.writeOriginHeaders(headers, allowedOrigin);
  }

  private writeOriginHeaders(headers: Headers, origin: string): void {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Credentials', 'true');
    headers.append('Vary', 'Origin');
  }

  // Tra origin (chuan hoa) neu nam trong danh sach va khac host; nguoc lai tra chuoi rong.
  private readCrossOrigin(request: Request): string {
    const origin = request.headers.get('origin');
    if (!origin) {
      return '';
    }
    if (this.isSameHost(origin, request)) {
      return '';
    }
    if (!this.isListed(origin)) {
      return '';
    }
    return CorsConfig.normalize(origin);
  }

  private isListed(origin: string): boolean {
    const normalized = CorsConfig.normalize(origin);
    return CorsConfig.allowedOrigins.includes(normalized);
  }

  // Chi tin header host that + TRUSTED_HOSTS; khong tin x-forwarded-* va request.url (Next dung x-forwarded-host dung URL).
  private isSameHost(origin: string, request: Request): boolean {
    let originHost = '';
    try {
      originHost = new URL(origin).host;
    } catch {
      return false;
    }
    if (CorsConfig.trustedHosts.includes(originHost)) {
      return true;
    }
    const hostHeader = request.headers.get('host');
    if (hostHeader && hostHeader === originHost) {
      return true;
    }
    return false;
  }
}
