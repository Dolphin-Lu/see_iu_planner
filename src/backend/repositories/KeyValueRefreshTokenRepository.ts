import 'server-only';
import { REFRESH_TTL_SECONDS } from '~/backend/config/authConfig';
import type { KeyValueStore } from '~/backend/infra/KeyValueStore';
import type { RefreshRecord, RefreshTokenRepository } from './RefreshTokenRepository';

interface UsedRecord {
  studentId: string;
}

export class KeyValueRefreshTokenRepository implements RefreshTokenRepository {
  constructor(private readonly store: KeyValueStore) {}

  async save(tokenHash: string, record: RefreshRecord): Promise<void> {
    await this.store.set(this.tokenKey(tokenHash), record, { ex: REFRESH_TTL_SECONDS });
    await this.store.sadd(this.userKey(record.studentId), tokenHash);
  }

  async find(tokenHash: string): Promise<RefreshRecord | null> {
    const record = await this.store.get<RefreshRecord>(this.tokenKey(tokenHash));
    return record;
  }

  // Xoa token da dung va ghi dau "da xoay" de phat hien dung lai.
  async retire(tokenHash: string, studentId: string): Promise<boolean> {
    await this.store.del(this.tokenKey(tokenHash));
    await this.store.srem(this.userKey(studentId), tokenHash);
    const used: UsedRecord = { studentId };
    await this.store.set(this.usedKey(tokenHash), used, { ex: REFRESH_TTL_SECONDS });
    return true;
  }

  async remove(tokenHash: string, studentId: string): Promise<void> {
    await this.store.del(this.tokenKey(tokenHash));
    await this.store.srem(this.userKey(studentId), tokenHash);
  }

  async findUsedOwner(tokenHash: string): Promise<string | null> {
    const used = await this.store.get<UsedRecord>(this.usedKey(tokenHash));
    if (!used) {
      return null;
    }
    return used.studentId;
  }

  async removeAllOfUser(studentId: string): Promise<void> {
    const hashes = await this.store.smembers(this.userKey(studentId));
    for (const tokenHash of hashes) {
      await this.store.del(this.tokenKey(tokenHash));
      await this.store.srem(this.userKey(studentId), tokenHash);
    }
  }

  private tokenKey(tokenHash: string): string {
    return `see_iu:rt:${tokenHash}`;
  }

  private usedKey(tokenHash: string): string {
    return `see_iu:rtused:${tokenHash}`;
  }

  private userKey(studentId: string): string {
    return `see_iu:rtuser:${studentId}`;
  }
}
