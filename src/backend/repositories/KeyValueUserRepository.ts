import 'server-only';
import type { KeyValueStore } from '~/backend/infra/KeyValueStore';
import type { AccountSummary, AuthRecord } from '~/shared/types/api';
import type { UserRepository } from './UserRepository';

const USERS_SET_KEY = 'see_iu:users';

export class KeyValueUserRepository implements UserRepository {
  constructor(private readonly store: KeyValueStore) {}

  async findAuth(studentId: string): Promise<AuthRecord | null> {
    const record = await this.store.get<AuthRecord>(this.authKey(studentId));
    return record;
  }

  async saveAuth(studentId: string, record: AuthRecord): Promise<void> {
    await this.store.set(this.authKey(studentId), record);
    await this.store.sadd(USERS_SET_KEY, studentId);
  }

  async listAccounts(): Promise<AccountSummary[]> {
    const members = await this.store.smembers(USERS_SET_KEY);
    const sortedIds = (members || []).sort();
    const accounts: AccountSummary[] = [];
    for (const studentId of sortedIds) {
      const record = await this.findAuth(studentId);
      if (!record) {
        continue;
      }
      accounts.push({
        studentId,
        role: record.role || 'student',
        createdAt: record.createdAt || null,
        updatedAt: record.updatedAt || null,
      });
    }
    return accounts;
  }

  private authKey(studentId: string): string {
    return `see_iu:auth:${studentId}`;
  }
}
