import 'server-only';
import type { KeyValueStore } from '~/backend/infra/KeyValueStore';
import type { OtpPurpose, OtpRecord } from '~/shared/types/api';
import { OTP_TTL_SECONDS } from '~/backend/config/authConfig';
import type { OtpRepository } from './OtpRepository';

export class KeyValueOtpRepository implements OtpRepository {
  constructor(private readonly store: KeyValueStore) {}

  async save(studentId: string, purpose: OtpPurpose, record: OtpRecord): Promise<void> {
    const key = this.otpKey(studentId, purpose);
    await this.store.set(key, record, { ex: OTP_TTL_SECONDS });
  }

  async find(studentId: string, purpose: OtpPurpose): Promise<OtpRecord | null> {
    const key = this.otpKey(studentId, purpose);
    const record = await this.store.get<OtpRecord>(key);
    return record;
  }

  async bumpAttempts(studentId: string, purpose: OtpPurpose): Promise<number> {
    const key = this.otpKey(studentId, purpose);
    const record = await this.store.get<OtpRecord>(key);
    if (!record) {
      return 0;
    }
    const updated: OtpRecord = { ...record, attempts: record.attempts + 1 };
    const remainingSeconds = this.remainingSeconds(record);
    await this.store.set(key, updated, { ex: remainingSeconds });
    return updated.attempts;
  }

  async remove(studentId: string, purpose: OtpPurpose): Promise<void> {
    const key = this.otpKey(studentId, purpose);
    await this.store.del(key);
  }

  private remainingSeconds(record: OtpRecord): number {
    const sentAtMs = Date.parse(record.sentAt);
    const expiresAtMs = sentAtMs + OTP_TTL_SECONDS * 1000;
    const remainingMs = expiresAtMs - Date.now();
    return Math.max(1, Math.ceil(remainingMs / 1000));
  }

  private otpKey(studentId: string, purpose: OtpPurpose): string {
    return `see_iu:otp:${purpose}:${studentId}`;
  }
}
