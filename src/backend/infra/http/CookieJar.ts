import 'server-only';
import {
  ACCESS_COOKIE_NAME,
  ACCESS_COOKIE_PATH,
  ACCESS_TTL_SECONDS,
  REFRESH_COOKIE_NAME,
  REFRESH_COOKIE_PATH,
  REFRESH_TTL_SECONDS,
} from '~/backend/config/authConfig';
import { Env } from '~/backend/config/env';

export class CookieJar {
  accessCookie(token: string): string {
    return this.build(ACCESS_COOKIE_NAME, token, ACCESS_COOKIE_PATH, ACCESS_TTL_SECONDS);
  }

  refreshCookie(token: string): string {
    return this.build(REFRESH_COOKIE_NAME, token, REFRESH_COOKIE_PATH, REFRESH_TTL_SECONDS);
  }

  clearAccessCookie(): string {
    return this.build(ACCESS_COOKIE_NAME, '', ACCESS_COOKIE_PATH, 0);
  }

  clearRefreshCookie(): string {
    return this.build(REFRESH_COOKIE_NAME, '', REFRESH_COOKIE_PATH, 0);
  }

  readAccessToken(cookieHeader: string | null): string {
    return this.read(cookieHeader, ACCESS_COOKIE_NAME);
  }

  readRefreshToken(cookieHeader: string | null): string {
    return this.read(cookieHeader, REFRESH_COOKIE_NAME);
  }

  private read(cookieHeader: string | null, name: string): string {
    if (!cookieHeader) {
      return '';
    }
    const pairs = cookieHeader.split(';');
    for (const pair of pairs) {
      const trimmed = pair.trim();
      const separatorIndex = trimmed.indexOf('=');
      if (separatorIndex < 0) {
        continue;
      }
      const cookieName = trimmed.slice(0, separatorIndex);
      if (cookieName === name) {
        return trimmed.slice(separatorIndex + 1);
      }
    }
    return '';
  }

  private build(name: string, value: string, path: string, maxAge: number): string {
    const sameSite = Env.cookieSameSite;
    const parts = [`${name}=${value}`, `Path=${path}`, `Max-Age=${maxAge}`, 'HttpOnly', `SameSite=${sameSite}`];
    if (Env.isProduction || sameSite === 'None') {
      parts.push('Secure');
    }
    return parts.join('; ');
  }
}
