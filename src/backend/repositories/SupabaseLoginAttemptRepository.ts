import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { LOGIN_LOCK_SECONDS } from '~/backend/config/authConfig';
import { SupabaseGateway } from '~/backend/infra/SupabaseGateway';
import type { LoginAttemptRepository } from './LoginAttemptRepository';

interface AttemptRow {
  fail_count: number;
  window_expires_at: string;
}

export class SupabaseLoginAttemptRepository implements LoginAttemptRepository {
  constructor(private readonly db: SupabaseClient) {}

  async countFailures(studentId: string): Promise<number> {
    const result = await this.db
      .from('login_attempts')
      .select('fail_count, window_expires_at')
      .eq('student_id', studentId)
      .maybeSingle();
    SupabaseGateway.ensure(result.error, 'attempt.count');
    if (!result.data) {
      return 0;
    }
    const row = result.data as AttemptRow;
    const windowEndMs = Date.parse(row.window_expires_at);
    if (windowEndMs <= Date.now()) {
      return 0;
    }
    return row.fail_count;
  }

  // Ham RPC dem nguyen tu, khong race khi nhieu yeu cau sai cung luc.
  async recordFailure(studentId: string): Promise<void> {
    const args = { p_student_id: studentId, p_window_seconds: LOGIN_LOCK_SECONDS };
    const result = await this.db.rpc('register_login_failure', args);
    SupabaseGateway.ensure(result.error, 'attempt.record');
  }

  async clear(studentId: string): Promise<void> {
    const result = await this.db.from('login_attempts').delete().eq('student_id', studentId);
    SupabaseGateway.ensure(result.error, 'attempt.clear');
  }
}
