import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { OTP_TTL_SECONDS } from '~/backend/config/authConfig';
import { SupabaseGateway } from '~/backend/infra/SupabaseGateway';
import type { OtpRecord } from '~/shared/types/api';
import type { OtpRepository } from './OtpRepository';

interface OtpRow {
  code: string;
  expires_at: string;
}

// Bang otp_codes khong co cot email: email luon la <mssv>@student.hcmiu.edu.vn nen dung lai tu MSSV khi doc.
export class SupabaseOtpRepository implements OtpRepository {
  constructor(private readonly db: SupabaseClient) {}

  async save(studentId: string, record: OtpRecord): Promise<void> {
    const expiresAt = new Date(Date.now() + OTP_TTL_SECONDS * 1000).toISOString();
    const row = { student_id: studentId, code: record.otp, created_at: new Date().toISOString(), expires_at: expiresAt };
    const result = await this.db.from('otp_codes').upsert(row, { onConflict: 'student_id' });
    SupabaseGateway.ensure(result.error, 'otp.save');
  }

  async find(studentId: string): Promise<OtpRecord | null> {
    const result = await this.db.from('otp_codes').select('code, expires_at').eq('student_id', studentId).maybeSingle();
    SupabaseGateway.ensure(result.error, 'otp.find');
    if (!result.data) {
      return null;
    }
    const row = result.data as OtpRow;
    const expiresAtMs = Date.parse(row.expires_at);
    if (expiresAtMs <= Date.now()) {
      return null;
    }
    const email = `${studentId.toLowerCase()}@student.hcmiu.edu.vn`;
    return { otp: row.code, email };
  }

  async remove(studentId: string): Promise<void> {
    const result = await this.db.from('otp_codes').delete().eq('student_id', studentId);
    SupabaseGateway.ensure(result.error, 'otp.remove');
  }
}
