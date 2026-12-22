import 'server-only';
import type { KeyValueStore } from '~/backend/infra/KeyValueStore';
import type { ExtractionRecord } from '~/shared/types/extraction';
import type { ExtractionRepository } from './ExtractionRepository';

export class KeyValueExtractionRepository implements ExtractionRepository {
  constructor(private readonly store: KeyValueStore) {}

  async save(record: ExtractionRecord, ttlSeconds?: number): Promise<void> {
    const key = this.recordKey(record.ownerId, record.id);
    if (ttlSeconds) {
      await this.store.set(key, record, { ex: ttlSeconds });
    } else {
      await this.store.set(key, record);
    }
    await this.store.sadd(this.indexKey(record.ownerId), record.id);
  }

  async find(ownerId: string, id: string): Promise<ExtractionRecord | null> {
    const record = await this.store.get<ExtractionRecord>(this.recordKey(ownerId, id));
    if (!record) {
      return null;
    }
    if (record.ownerId !== ownerId) {
      return null;
    }
    return record;
  }

  async listByOwner(ownerId: string): Promise<ExtractionRecord[]> {
    const ids = await this.store.smembers(this.indexKey(ownerId));
    const records: ExtractionRecord[] = [];
    for (const id of ids) {
      const record = await this.find(ownerId, id);
      if (!record) {
        await this.store.srem(this.indexKey(ownerId), id);
        continue;
      }
      records.push(record);
    }
    return records;
  }

  async remove(ownerId: string, id: string): Promise<void> {
    await this.store.del(this.recordKey(ownerId, id));
    await this.store.srem(this.indexKey(ownerId), id);
  }

  async confirm(record: ExtractionRecord): Promise<ExtractionRecord | null> {
    const current = await this.find(record.ownerId, record.id);
    if (!current || current.status !== 'pending') {
      return null;
    }
    const owned = await this.listByOwner(record.ownerId);
    for (const old of owned) {
      const isOldConfirmed = old.status === 'confirmed' && old.kind === record.kind && old.id !== record.id;
      if (isOldConfirmed) {
        await this.remove(record.ownerId, old.id);
      }
    }
    await this.save(record);
    return record;
  }

  async saveConfirmedTimetable(record: ExtractionRecord): Promise<ExtractionRecord> {
    const owned = await this.listByOwner(record.ownerId);
    for (const old of owned) {
      const isOldTimetable = old.status === 'confirmed' && old.kind === 'timetable';
      if (isOldTimetable) {
        await this.remove(record.ownerId, old.id);
      }
    }
    await this.save(record);
    return record;
  }

  // listByOwner da bo cac ban het han (khoa het TTL) khoi chi muc.
  async purgeExpiredPending(ownerId: string): Promise<void> {
    await this.listByOwner(ownerId);
  }

  private recordKey(ownerId: string, id: string): string {
    return `see_iu:extract:${ownerId}:${id}`;
  }

  private indexKey(ownerId: string): string {
    return `see_iu:extractuser:${ownerId}`;
  }
}
