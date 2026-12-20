import 'server-only';
import type { KeyValueStore } from '~/backend/infra/KeyValueStore';
import type { ProgressData } from '~/shared/types/api';
import type { ProgressRepository } from './ProgressRepository';

export class KeyValueProgressRepository implements ProgressRepository {
  constructor(private readonly store: KeyValueStore) {}

  async find(studentId: string): Promise<ProgressData | null> {
    const data = await this.store.get<ProgressData>(this.dataKey(studentId));
    return data;
  }

  async save(studentId: string, data: ProgressData): Promise<void> {
    await this.store.set(this.dataKey(studentId), data);
  }

  private dataKey(studentId: string): string {
    return `see_iu:data:${studentId}`;
  }
}
