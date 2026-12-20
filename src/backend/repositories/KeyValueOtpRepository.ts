import 'server-only';
import type { KeyValueStore } from '~/backend/infra/KeyValueStore';
import type { OtpRecord } from '~/shared/types/api';
import { OTP_TTL_SECONDS } from '~/backend/config/authConfig';
import type { OtpRepository } from './OtpRepository';

export class KeyValueOtpRepository implements OtpRepository {
  constructor(private readonly store: KeyValueStore) {}

  async save(studentId: string, record: OtpRecord): Promise<void> {
    await this.store.set(this.otpKey(studentId), record, { ex: OTP_TTL_SECONDS });
  }

  async find(studentId: string): Promise<OtpRecord | null> {
    const record = await this.store.get<OtpRecord>(this.otpKey(studentId));
    return record;
  }

  async remove(studentId: string): Promise<void> {
    await this.store.del(this.otpKey(studentId));
  }

  private otpKey(studentId: string): string {
    return `see_iu:otp:${studentId}`;
  }
}
