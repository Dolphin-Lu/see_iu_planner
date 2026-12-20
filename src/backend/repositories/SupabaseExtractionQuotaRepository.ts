import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseGateway } from '~/backend/infra/SupabaseGateway';
import type { ExtractionQuotaRepository, QuotaUsage } from './ExtractionQuotaRepository';

interface QuotaRow {
  used_count: number;
  window_expires_at: string;
}

export class SupabaseExtractionQuotaRepository implements ExtractionQuotaRepository {
  constructor(private readonly db: SupabaseClient) {}

  // Ham RPC dem va so sanh nguyen tu trong mot cau lenh, khong race.
  async tryConsume(studentId: string, limit: number, windowSeconds: number): Promise<boolean> {
    const args = { p_student_id: studentId, p_limit: limit, p_window_seconds: windowSeconds };
    const result = await this.db.rpc('consume_extract_quota', args);
    SupabaseGateway.ensure(result.error, 'quota.consume');
    return result.data === true;
  }

  async refund(studentId: string): Promise<void> {
    const result = await this.db.rpc('refund_extract_quota', { p_student_id: studentId });
    SupabaseGateway.ensure(result.error, 'quota.refund');
  }

  async usage(studentId: string): Promise<QuotaUsage> {
    const result = await this.db
      .from('extract_quota')
      .select('used_count, window_expires_at')
      .eq('student_id', studentId)
      .maybeSingle();
    SupabaseGateway.ensure(result.error, 'quota.usage');
    if (!result.data) {
      return { used: 0, resetsAt: null };
    }
    const row = result.data as QuotaRow;
    const expiresAtMs = Date.parse(row.window_expires_at);
    if (expiresAtMs <= Date.now() || row.used_count <= 0) {
      return { used: 0, resetsAt: null };
    }
    return { used: row.used_count, resetsAt: new Date(expiresAtMs).toISOString() };
  }
}
