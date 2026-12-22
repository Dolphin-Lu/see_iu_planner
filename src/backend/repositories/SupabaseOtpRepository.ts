import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { OTP_TTL_SECONDS } from '~/backend/config/authConfig';
import { SupabaseGateway } from '~/backend/infra/SupabaseGateway';
import type { OtpPurpose, OtpRecord, PendingRegistration } from '~/shared/types/api';
import type { OtpRepository } from './OtpRepository';

interface OtpRow {
  code: string;
  email: string;
  attempts: number;
  sent_at: string;
  expires_at: string;
  payload: PendingRegistration | null;
}

const OTP_COLUMNS = 'code, email, attempts, sent_at, expires_at, payload';

// Mọi truy vấn dùng tham số (.eq / rpc), không ghép chuỗi người dùng vào câu lệnh.
export class SupabaseOtpRepository implements OtpRepository {
  constructor(private readonly db: SupabaseClient) {}

  async save(studentId: string, purpose: OtpPurpose, record: OtpRecord): Promise<void> {
    const sentAtMs = Date.parse(record.sentAt);
    const expiresAt = new Date(sentAtMs + OTP_TTL_SECONDS * 1000).toISOString();
    const row = {
      student_id: studentId,
      purpose,
      code: record.code,
      email: record.email,
      attempts: record.attempts,
      sent_at: record.sentAt,
      expires_at: expiresAt,
      payload: record.payload || null,
    };
    const result = await this.db.from('otp_codes').upsert(row, { onConflict: 'student_id,purpose' });
    SupabaseGateway.ensure(result.error, 'otp.save');
  }

  async find(studentId: string, purpose: OtpPurpose): Promise<OtpRecord | null> {
    const result = await this.db
      .from('otp_codes')
      .select(OTP_COLUMNS)
      .eq('student_id', studentId)
      .eq('purpose', purpose)
      .maybeSingle();
    SupabaseGateway.ensure(result.error, 'otp.find');
    if (!result.data) {
      return null;
    }
    const row = result.data as OtpRow;
    const expiresAtMs = Date.parse(row.expires_at);
    if (expiresAtMs <= Date.now()) {
      return null;
    }
    return this.toRecord(row);
  }

  // Hàm RPC tăng nguyên tử, không race khi nhiều lần thử cùng lúc.
  async bumpAttempts(studentId: string, purpose: OtpPurpose): Promise<number> {
    const args = { p_student_id: studentId, p_purpose: purpose };
    const result = await this.db.rpc('bump_otp_attempts', args);
    SupabaseGateway.ensure(result.error, 'otp.bump');
    const count = Number(result.data);
    return count;
  }

  async remove(studentId: string, purpose: OtpPurpose): Promise<void> {
    const result = await this.db.from('otp_codes').delete().eq('student_id', studentId).eq('purpose', purpose);
    SupabaseGateway.ensure(result.error, 'otp.remove');
  }

  private toRecord(row: OtpRow): OtpRecord {
    const record: OtpRecord = {
      code: row.code,
      email: row.email,
      sentAt: row.sent_at,
      attempts: row.attempts,
    };
    if (row.payload) {
      record.payload = row.payload;
    }
    return record;
  }
}
