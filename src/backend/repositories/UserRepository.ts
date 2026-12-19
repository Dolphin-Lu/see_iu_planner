import 'server-only';
import type { KeyValueStore } from '../infra/KeyValueStore';
import type { AuthRecord } from '~/shared/types/api';

const USERS_SET_KEY = 'see_iu:users';

export class UserRepository {
  constructor(private readonly store: KeyValueStore) {}

  async findAuth(studentId: string): Promise<AuthRecord | null> {
    const record = await this.store.get<AuthRecord>(this.authKey(studentId));
    return record;
  }

  async saveAuth(studentId: string, record: AuthRecord): Promise<void> {
    await this.store.set(this.authKey(studentId), record);
  }

  async addUser(studentId: string): Promise<void> {
    await this.store.sadd(USERS_SET_KEY, studentId);
  }

  async listUsers(): Promise<string[]> {
    const users = await this.store.smembers(USERS_SET_KEY);
    return users || [];
  }

  private authKey(studentId: string): string {
    return `see_iu:auth:${studentId}`;
  }
}
