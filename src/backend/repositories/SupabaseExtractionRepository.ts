import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseGateway } from '~/backend/infra/SupabaseGateway';
import type { ExtractionData, ExtractionKind, ExtractionRecord, ExtractionStatus } from '~/shared/types/extraction';
import type { ExtractionRepository } from './ExtractionRepository';

interface ExtractionRow {
  id: string;
  owner_id: string;
  kind: ExtractionKind;
  status: ExtractionStatus;
  data: ExtractionData;
  created_at: string;
  updated_at: string;
  expires_at: string | null;
}

export class SupabaseExtractionRepository implements ExtractionRepository {
  constructor(private readonly db: SupabaseClient) {}

  // Ban pending het han qua record.expiresAt (ttlSeconds khong can vi cot expires_at da lo han).
  async save(record: ExtractionRecord): Promise<void> {
    const row = {
      id: record.id,
      owner_id: record.ownerId,
      kind: record.kind,
      status: record.status,
      data: record.data,
      warnings: record.data.warnings,
      created_at: record.createdAt,
      expires_at: record.expiresAt,
    };
    const result = await this.db.from('extractions').upsert(row, { onConflict: 'id' });
    SupabaseGateway.ensure(result.error, 'extraction.save');
  }

  async find(ownerId: string, id: string): Promise<ExtractionRecord | null> {
    const result = await this.db.from('extractions').select('*').eq('owner_id', ownerId).eq('id', id).maybeSingle();
    SupabaseGateway.ensure(result.error, 'extraction.find');
    if (!result.data) {
      return null;
    }
    const row = result.data as ExtractionRow;
    if (this.isExpired(row)) {
      return null;
    }
    return this.toRecord(row);
  }

  async listByOwner(ownerId: string): Promise<ExtractionRecord[]> {
    const result = await this.db
      .from('extractions')
      .select('*')
      .eq('owner_id', ownerId)
      .order('created_at', { ascending: false });
    SupabaseGateway.ensure(result.error, 'extraction.list');
    const rows = (result.data || []) as ExtractionRow[];
    const liveRows = rows.filter((row) => !this.isExpired(row));
    return liveRows.map((row) => this.toRecord(row));
  }

  async remove(ownerId: string, id: string): Promise<void> {
    const result = await this.db.from('extractions').delete().eq('owner_id', ownerId).eq('id', id);
    SupabaseGateway.ensure(result.error, 'extraction.remove');
  }

  async confirm(record: ExtractionRecord): Promise<ExtractionRecord | null> {
    const args = {
      p_owner_id: record.ownerId,
      p_id: record.id,
      p_data: record.data,
      p_warnings: record.data.warnings,
    };
    const result = await this.db.rpc('confirm_extraction', args);
    SupabaseGateway.ensure(result.error, 'extraction.confirm');
    const rows = (result.data || []) as ExtractionRow[];
    if (rows.length === 0) {
      return null;
    }
    return this.toRecord(rows[0]);
  }

  // Chi dung .eq()/.maybeSingle() va gia tri co tham so; khong ghep chuoi vao bo loc.
  async saveConfirmedTimetable(record: ExtractionRecord): Promise<ExtractionRecord> {
    const existing = await this.db
      .from('extractions')
      .select('id')
      .eq('owner_id', record.ownerId)
      .eq('kind', 'timetable')
      .eq('status', 'confirmed')
      .maybeSingle();
    SupabaseGateway.ensure(existing.error, 'extraction.findConfirmedTimetable');
    if (existing.data) {
      const existingId = (existing.data as { id: string }).id;
      return this.updateConfirmedTimetable(record, existingId);
    }
    return this.insertConfirmedTimetable(record);
  }

  private async updateConfirmedTimetable(record: ExtractionRecord, existingId: string): Promise<ExtractionRecord> {
    const changes = { data: record.data, warnings: record.data.warnings };
    const result = await this.db
      .from('extractions')
      .update(changes)
      .eq('owner_id', record.ownerId)
      .eq('id', existingId)
      .select('*')
      .single();
    SupabaseGateway.ensure(result.error, 'extraction.updateConfirmedTimetable');
    return this.toRecord(result.data as ExtractionRow);
  }

  private async insertConfirmedTimetable(record: ExtractionRecord): Promise<ExtractionRecord> {
    const row = {
      id: record.id,
      owner_id: record.ownerId,
      kind: 'timetable',
      status: 'confirmed',
      data: record.data,
      warnings: record.data.warnings,
      created_at: record.createdAt,
      expires_at: null,
    };
    const result = await this.db.from('extractions').insert(row).select('*').single();
    SupabaseGateway.ensure(result.error, 'extraction.insertConfirmedTimetable');
    return this.toRecord(result.data as ExtractionRow);
  }

  async purgeExpiredPending(ownerId: string): Promise<void> {
    const nowIso = new Date().toISOString();
    const result = await this.db
      .from('extractions')
      .delete()
      .eq('owner_id', ownerId)
      .eq('status', 'pending')
      .lt('expires_at', nowIso);
    SupabaseGateway.ensure(result.error, 'extraction.purge');
  }

  private isExpired(row: ExtractionRow): boolean {
    if (!row.expires_at) {
      return false;
    }
    const expiresAtMs = Date.parse(row.expires_at);
    return expiresAtMs <= Date.now();
  }

  private toRecord(row: ExtractionRow): ExtractionRecord {
    return {
      id: row.id,
      ownerId: row.owner_id,
      kind: row.kind,
      status: row.status,
      data: row.data,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      expiresAt: row.expires_at,
    };
  }
}
