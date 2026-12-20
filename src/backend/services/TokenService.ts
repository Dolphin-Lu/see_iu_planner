import 'server-only';
import { SignJWT, jwtVerify } from 'jose';
import { ACCESS_TOKEN_LIFETIME } from '~/backend/config/authConfig';
import { Env } from '~/backend/config/env';
import type { Role, SessionSubject } from '~/shared/types/api';

const ACCESS_TOKEN_TYPE = 'access';

export class TokenService {
  async signAccess(subject: SessionSubject): Promise<string> {
    const secretKey = this.secretKey();
    const jwt = new SignJWT({ role: subject.role, type: ACCESS_TOKEN_TYPE });
    jwt.setProtectedHeader({ alg: 'HS256' });
    jwt.setSubject(subject.studentId);
    jwt.setIssuedAt();
    jwt.setExpirationTime(ACCESS_TOKEN_LIFETIME);
    const token = await jwt.sign(secretKey);
    return token;
  }

  async verifyAccess(token: string): Promise<SessionSubject | null> {
    if (!token) {
      return null;
    }
    const secretKey = this.secretKey();
    try {
      const verified = await jwtVerify(token, secretKey, { algorithms: ['HS256'] });
      return this.readSubject(verified.payload);
    } catch {
      return null;
    }
  }

  private readSubject(payload: Record<string, unknown>): SessionSubject | null {
    if (payload.type !== ACCESS_TOKEN_TYPE) {
      return null;
    }
    const studentId = payload.sub;
    if (typeof studentId !== 'string' || !studentId) {
      return null;
    }
    const role = this.readRole(payload.role);
    if (!role) {
      return null;
    }
    return { studentId, role };
  }

  private readRole(value: unknown): Role | null {
    if (value === 'admin') {
      return 'admin';
    }
    if (value === 'student') {
      return 'student';
    }
    return null;
  }

  private secretKey(): Uint8Array {
    const encoder = new TextEncoder();
    return encoder.encode(Env.jwtSecret);
  }
}
