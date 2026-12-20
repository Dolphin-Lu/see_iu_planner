import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseGateway } from '~/backend/infra/SupabaseGateway';
import type { RefreshRecord, RefreshTokenRepository } from './RefreshTokenRepository';

interface RefreshRow {
  student_id: string;
  created_at: string;
  expires_at: string;
}

export class SupabaseRefreshTokenRepository implements RefreshTokenRepository {
  constructor(private readonly db: SupabaseClient) {}

  async save(tokenHash: string, record: RefreshRecord): Promise<void> {
    await this.removeExpiredOfUser(record.studentId);
    const row = {
      token_hash: tokenHash,
      student_id: record.studentId,
      created_at: record.createdAt,
      expires_at: record.expiresAt,
    };
    const result = await this.db.from('refresh_tokens').insert(row);
    SupabaseGateway.ensure(result.error, 'refresh.save');
  }

  async find(tokenHash: string): Promise<RefreshRecord | null> {
    const result = await this.db
      .from('refresh_tokens')
      .select('student_id, created_at, expires_at')
      .eq('token_hash', tokenHash)
      .is('used_at', null)
      .maybeSingle();
    SupabaseGateway.ensure(result.error, 'refresh.find');
    if (!result.data) {
      return null;
    }
    const row = result.data as RefreshRow;
    return { studentId: row.student_id, createdAt: row.created_at, expiresAt: row.expires_at };
  }

  // update ... where used_at is null returning: chi MOT nguoi thang khi hai yeu cau cung xoay mot token.
  async retire(tokenHash: string, studentId: string): Promise<boolean> {
    const usedAt = new Date().toISOString();
    const result = await this.db
      .from('refresh_tokens')
      .update({ used_at: usedAt })
      .eq('token_hash', tokenHash)
      .eq('student_id', studentId)
      .is('used_at', null)
      .select('token_hash');
    SupabaseGateway.ensure(result.error, 'refresh.retire');
    const updatedRows = result.data || [];
    return updatedRows.length > 0;
  }

  async remove(tokenHash: string, studentId: string): Promise<void> {
    const result = await this.db.from('refresh_tokens').delete().eq('token_hash', tokenHash).eq('student_id', studentId);
    SupabaseGateway.ensure(result.error, 'refresh.remove');
  }

  async findUsedOwner(tokenHash: string): Promise<string | null> {
    const result = await this.db
      .from('refresh_tokens')
      .select('student_id')
      .eq('token_hash', tokenHash)
      .not('used_at', 'is', null)
      .maybeSingle();
    SupabaseGateway.ensure(result.error, 'refresh.used');
    if (!result.data) {
      return null;
    }
    const row = result.data as RefreshRow;
    return row.student_id;
  }

  async removeAllOfUser(studentId: string): Promise<void> {
    const result = await this.db.from('refresh_tokens').delete().eq('student_id', studentId);
    SupabaseGateway.ensure(result.error, 'refresh.removeAll');
  }

  private async removeExpiredOfUser(studentId: string): Promise<void> {
    const nowIso = new Date().toISOString();
    const result = await this.db.from('refresh_tokens').delete().eq('student_id', studentId).lt('expires_at', nowIso);
    SupabaseGateway.ensure(result.error, 'refresh.cleanup');
  }
}
