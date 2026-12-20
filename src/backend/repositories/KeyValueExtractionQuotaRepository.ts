import 'server-only';
import type { KeyValueStore } from '~/backend/infra/KeyValueStore';
import type { ExtractionQuotaRepository, QuotaUsage } from './ExtractionQuotaRepository';

interface QuotaRecord {
  count: number;
  resetAt: number;
}

export class KeyValueExtractionQuotaRepository implements ExtractionQuotaRepository {
  constructor(private readonly store: KeyValueStore) {}

  async tryConsume(studentId: string, limit: number, windowSeconds: number): Promise<boolean> {
    const key = this.quotaKey(studentId);
    const now = Date.now();
    const existing = await this.store.get<QuotaRecord>(key);
    if (!existing || existing.resetAt <= now) {
      const fresh: QuotaRecord = { count: 1, resetAt: now + windowSeconds * 1000 };
      await this.store.set(key, fresh, { ex: windowSeconds });
      return true;
    }
    if (existing.count >= limit) {
      return false;
    }
    const updated: QuotaRecord = { count: existing.count + 1, resetAt: existing.resetAt };
    await this.writeKeepingWindow(key, updated, now);
    return true;
  }

  async refund(studentId: string): Promise<void> {
    const key = this.quotaKey(studentId);
    const now = Date.now();
    const existing = await this.store.get<QuotaRecord>(key);
    if (!existing || existing.resetAt <= now) {
      return;
    }
    const lowered = Math.max(existing.count - 1, 0);
    const updated: QuotaRecord = { count: lowered, resetAt: existing.resetAt };
    await this.writeKeepingWindow(key, updated, now);
  }

  async usage(studentId: string): Promise<QuotaUsage> {
    const existing = await this.store.get<QuotaRecord>(this.quotaKey(studentId));
    const now = Date.now();
    if (!existing || existing.resetAt <= now || existing.count === 0) {
      return { used: 0, resetsAt: null };
    }
    return { used: existing.count, resetsAt: new Date(existing.resetAt).toISOString() };
  }

  private async writeKeepingWindow(key: string, record: QuotaRecord, now: number): Promise<void> {
    const remainingMs = record.resetAt - now;
    const remainingSeconds = Math.max(1, Math.ceil(remainingMs / 1000));
    await this.store.set(key, record, { ex: remainingSeconds });
  }

  private quotaKey(studentId: string): string {
    return `see_iu:extractquota:${studentId}`;
  }
}
