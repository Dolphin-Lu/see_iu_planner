import 'server-only';
import { Env } from '~/backend/config/env';

const DEFAULT_ALLOWED_METHODS = 'GET, POST, OPTIONS';
const DEFAULT_ALLOWED_HEADERS = 'Content-Type';
const PREFLIGHT_MAX_AGE_SECONDS = 600;
const DEV_ORIGINS = ['http://localhost:3000', 'http://127.0.0.1:3000'];

// Cau hinh CORS doc tu bien moi truong.
//   CORS_ALLOWED_ORIGINS: danh sach origin cach nhau dau phay (mac dinh rong = chi cung origin).
//   TRUSTED_HOSTS: host that sau proxy, cach nhau dau phay (mac dinh rong).
//   CORS_ALLOWED_METHODS: mac dinh "GET, POST, OPTIONS".
//   CORS_ALLOWED_HEADERS: mac dinh "Content-Type".
// Ngoai production tu them http://localhost:3000 va http://127.0.0.1:3000.
// Khong bao gio tra "*" (vi co kem cookie).
// Neu frontend o ten mien KHAC backend thi cookie phien phai la SameSite=None; Secure:
// dat COOKIE_SAME_SITE=none (CookieJar tu them Secure).
export class CorsConfig {
  static get allowedOrigins(): string[] {
    const raw = process.env.CORS_ALLOWED_ORIGINS || '';
    const parts = raw.split(',');
    const trimmed = parts.map((part) => CorsConfig.normalize(part));
    const listed = trimmed.filter((part) => part.length > 0);
    if (Env.isProduction) {
      return listed;
    }
    return [...listed, ...DEV_ORIGINS];
  }

  // Host that sau proxy (vd. "app.example.com"), cach nhau dau phay, mac dinh rong.
  static get trustedHosts(): string[] {
    const raw = process.env.TRUSTED_HOSTS || '';
    const parts = raw.split(',');
    const trimmed = parts.map((part) => part.trim().toLowerCase());
    return trimmed.filter((part) => part.length > 0);
  }

  static get allowedMethods(): string {
    return process.env.CORS_ALLOWED_METHODS || DEFAULT_ALLOWED_METHODS;
  }

  static get allowedHeaders(): string {
    return process.env.CORS_ALLOWED_HEADERS || DEFAULT_ALLOWED_HEADERS;
  }

  static get maxAgeSeconds(): number {
    return PREFLIGHT_MAX_AGE_SECONDS;
  }

  static normalize(origin: string): string {
    const trimmed = origin.trim();
    return trimmed.replace(/\/+$/, '');
  }
}
