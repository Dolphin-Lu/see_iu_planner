import 'server-only';
import { LOGIN_LOCK_SECONDS } from '~/backend/config/authConfig';
import type { KeyValueStore } from '~/backend/infra/KeyValueStore';
import type { LoginAttemptRepository } from './LoginAttemptRepository';

interface AttemptRecord {
  count: number;
  resetAt: number;
}

export class KeyValueLoginAttemptRepository implements LoginAttemptRepository {
  constructor(private readonly store: KeyValueStore) {}

  async countFailures(studentId: string): Promise<number> {
    const record = await this.store.get<AttemptRecord>(this.attemptKey(studentId));
    if (!record) {
      return 0;
    }
    return record.count;
  }

  async recordFailure(studentId: string): Promise<void> {
    const now = Date.now();
    const existing = await this.store.get<AttemptRecord>(this.attemptKey(studentId));
    if (!existing) {
      const fresh: AttemptRecord = { count: 1, resetAt: now + LOGIN_LOCK_SECONDS * 1000 };
      await this.store.set(this.attemptKey(studentId), fresh, { ex: LOGIN_LOCK_SECONDS });
      return;
    }
    const remainingMs = existing.resetAt - now;
    const remainingSeconds = Math.max(1, Math.ceil(remainingMs / 1000));
    const updated: AttemptRecord = { count: existing.count + 1, resetAt: existing.resetAt };
    await this.store.set(this.attemptKey(studentId), updated, { ex: remainingSeconds });
  }

  async clear(studentId: string): Promise<void> {
    await this.store.del(this.attemptKey(studentId));
  }

  private attemptKey(studentId: string): string {
    return `see_iu:loginfail:${studentId}`;
  }
}
