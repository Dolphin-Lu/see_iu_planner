import 'server-only';
import crypto from 'crypto';
import { REFRESH_TOKEN_BYTES, REFRESH_TTL_SECONDS } from '~/backend/config/authConfig';
import type { RefreshTokenRepository } from '~/backend/repositories/RefreshTokenRepository';
import type { SessionSubject } from '~/shared/types/api';
import type { TokenService } from './TokenService';

export interface IssuedTokens {
  accessToken: string;
  refreshToken: string;
}

export class SessionService {
  constructor(
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly tokens: TokenService,
  ) {}

  async issue(subject: SessionSubject): Promise<IssuedTokens> {
    const accessToken = await this.tokens.signAccess(subject);
    const refreshToken = await this.createRefreshToken(subject.studentId);
    return { accessToken, refreshToken };
  }

  async authenticate(accessToken: string): Promise<SessionSubject | null> {
    const subject = await this.tokens.verifyAccess(accessToken);
    return subject;
  }

  // Dung 1 refresh token: tra ve MSSV neu hop le va xoa token cu (xoay vong).
  // Token da bi xoay roi ma bi dung lai thi coi la bi danh cap: thu hoi het token cua MSSV do.
  async consumeRefreshToken(refreshToken: string): Promise<string | null> {
    if (!refreshToken) {
      return null;
    }
    const tokenHash = this.hashToken(refreshToken);
    const record = await this.refreshTokens.find(tokenHash);
    if (!record) {
      await this.revokeIfReused(tokenHash);
      return null;
    }
    const expiresAtMs = Date.parse(record.expiresAt);
    if (expiresAtMs <= Date.now()) {
      await this.refreshTokens.remove(tokenHash, record.studentId);
      return null;
    }
    const retired = await this.refreshTokens.retire(tokenHash, record.studentId);
    if (!retired) {
      await this.revokeIfReused(tokenHash);
      return null;
    }
    return record.studentId;
  }

  async revokeRefreshToken(refreshToken: string): Promise<void> {
    if (!refreshToken) {
      return;
    }
    const tokenHash = this.hashToken(refreshToken);
    const record = await this.refreshTokens.find(tokenHash);
    if (!record) {
      return;
    }
    await this.refreshTokens.remove(tokenHash, record.studentId);
  }

  async revokeAll(studentId: string): Promise<void> {
    await this.refreshTokens.removeAllOfUser(studentId);
  }

  private async revokeIfReused(tokenHash: string): Promise<void> {
    const owner = await this.refreshTokens.findUsedOwner(tokenHash);
    if (!owner) {
      return;
    }
    await this.refreshTokens.removeAllOfUser(owner);
  }

  private async createRefreshToken(studentId: string): Promise<string> {
    const randomBytes = crypto.randomBytes(REFRESH_TOKEN_BYTES);
    const refreshToken = randomBytes.toString('base64url');
    const tokenHash = this.hashToken(refreshToken);
    const now = Date.now();
    const createdAt = new Date(now).toISOString();
    const expiresAt = new Date(now + REFRESH_TTL_SECONDS * 1000).toISOString();
    await this.refreshTokens.save(tokenHash, { studentId, createdAt, expiresAt });
    return refreshToken;
  }

  private hashToken(token: string): string {
    const hasher = crypto.createHash('sha256');
    hasher.update(token);
    return hasher.digest('hex');
  }
}
