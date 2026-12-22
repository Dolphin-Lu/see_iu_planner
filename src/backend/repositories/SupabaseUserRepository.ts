import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { StudentEmail } from '~/backend/infra/StudentEmail';
import { SupabaseGateway } from '~/backend/infra/SupabaseGateway';
import type { AccountSummary, AuthRecord, Role } from '~/shared/types/api';
import type { UserRepository } from './UserRepository';

const HASH_ALGO_DEFAULT = 'sha256';

interface UserRow {
  student_id: string;
  password_hash: string;
  role: Role;
  created_at: string;
  updated_at: string;
  reset_at: string | null;
  email: string | null;
  email_verified_at: string | null;
}

interface UserWrite {
  student_id: string;
  password_hash: string;
  hash_algo: string;
  role: Role;
  created_at?: string;
  updated_at?: string;
  reset_at?: string | null;
  email?: string;
  email_verified_at?: string;
}

export class SupabaseUserRepository implements UserRepository {
  constructor(private readonly db: SupabaseClient) {}

  async findAuth(studentId: string): Promise<AuthRecord | null> {
    const result = await this.db.from('users').select('*').eq('student_id', studentId).maybeSingle();
    SupabaseGateway.ensure(result.error, 'users.find');
    if (!result.data) {
      return null;
    }
    const row = result.data as UserRow;
    return this.toRecord(row);
  }

  async saveAuth(studentId: string, record: AuthRecord): Promise<void> {
    const row: UserWrite = {
      student_id: studentId,
      password_hash: record.passwordHash,
      hash_algo: HASH_ALGO_DEFAULT,
      role: record.role || 'student',
    };
    if (record.createdAt) {
      row.created_at = record.createdAt;
    }
    if (record.updatedAt) {
      row.updated_at = record.updatedAt;
    }
    if (record.resetAt) {
      row.reset_at = record.resetAt;
    }
    if (record.emailVerifiedAt) {
      row.email = StudentEmail.forStudent(studentId);
      row.email_verified_at = record.emailVerifiedAt;
    }
    const result = await this.db.from('users').upsert(row, { onConflict: 'student_id' });
    SupabaseGateway.ensure(result.error, 'users.save');
  }

  async listAccounts(): Promise<AccountSummary[]> {
    const result = await this.db
      .from('users')
      .select('student_id, role, created_at, updated_at')
      .order('student_id', { ascending: true });
    SupabaseGateway.ensure(result.error, 'users.list');
    const rows = (result.data || []) as UserRow[];
    return rows.map((row) => this.toSummary(row));
  }

  private toRecord(row: UserRow): AuthRecord {
    const record: AuthRecord = {
      studentId: row.student_id,
      passwordHash: row.password_hash,
      role: row.role,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
    if (row.reset_at) {
      record.resetAt = row.reset_at;
    }
    if (row.email_verified_at) {
      record.emailVerifiedAt = row.email_verified_at;
    }
    return record;
  }

  private toSummary(row: UserRow): AccountSummary {
    return {
      studentId: row.student_id,
      role: row.role,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
