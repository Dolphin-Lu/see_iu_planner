import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseGateway } from '~/backend/infra/SupabaseGateway';
import type { ProgressData } from '~/shared/types/api';
import type { ProgressRepository } from './ProgressRepository';

interface ProgressRow {
  data: ProgressData;
}

export class SupabaseProgressRepository implements ProgressRepository {
  constructor(private readonly db: SupabaseClient) {}

  async find(studentId: string): Promise<ProgressData | null> {
    const result = await this.db.from('progress').select('data').eq('student_id', studentId).maybeSingle();
    SupabaseGateway.ensure(result.error, 'progress.find');
    if (!result.data) {
      return null;
    }
    const row = result.data as ProgressRow;
    return row.data;
  }

  async save(studentId: string, data: ProgressData): Promise<void> {
    const row = { student_id: studentId, data };
    const result = await this.db.from('progress').upsert(row, { onConflict: 'student_id' });
    SupabaseGateway.ensure(result.error, 'progress.save');
  }
}
