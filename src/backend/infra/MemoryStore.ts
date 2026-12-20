import 'server-only';
import seed from '~/../data/seed.json';
import type { KeyValueStore, SetOptions } from './KeyValueStore';
import { PasswordHasher } from './PasswordHasher';

interface StoredEntry {
  json: string;
  expiresAt: number | null;
}

const DEV_STUDENT_ID = 'EEACIU24001';
const DEV_PASSWORD = 'devpass1234';

// Chi dung khi dev/test (khong co bien Redis). Du lieu mat khi tat server.
export class MemoryStore implements KeyValueStore {
  private readonly entries = new Map<string, StoredEntry>();
  private readonly sets = new Map<string, Set<string>>();

  constructor() {
    this.loadSeed();
  }

  async get<T>(key: string): Promise<T | null> {
    const entry = this.entries.get(key);
    if (!entry) {
      return null;
    }
    if (this.isExpired(entry)) {
      this.entries.delete(key);
      return null;
    }
    const value = JSON.parse(entry.json) as T;
    return value;
  }

  async set(key: string, value: unknown, options?: SetOptions): Promise<void> {
    this.putEntry(key, value, options);
  }

  async del(key: string): Promise<void> {
    this.entries.delete(key);
  }

  async sadd(key: string, member: string): Promise<void> {
    this.addMember(key, member);
  }

  async srem(key: string, member: string): Promise<void> {
    const members = this.sets.get(key);
    if (!members) {
      return;
    }
    members.delete(member);
  }

  async smembers(key: string): Promise<string[]> {
    const members = this.sets.get(key);
    if (!members) {
      return [];
    }
    return Array.from(members);
  }

  private isExpired(entry: StoredEntry): boolean {
    if (entry.expiresAt === null) {
      return false;
    }
    return Date.now() >= entry.expiresAt;
  }

  private putEntry(key: string, value: unknown, options?: SetOptions): void {
    const json = JSON.stringify(value);
    let expiresAt: number | null = null;
    if (options && options.ex) {
      expiresAt = Date.now() + options.ex * 1000;
    }
    this.entries.set(key, { json, expiresAt });
  }

  private addMember(key: string, member: string): void {
    let members = this.sets.get(key);
    if (!members) {
      members = new Set<string>();
      this.sets.set(key, members);
    }
    members.add(member);
  }

  private loadSeed(): void {
    const hasher = new PasswordHasher();
    const passwordHash = hasher.hash(DEV_PASSWORD);
    const authRecord = {
      studentId: DEV_STUDENT_ID,
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    this.putEntry(`see_iu:auth:${DEV_STUDENT_ID}`, authRecord);
    this.putEntry(`see_iu:data:${DEV_STUDENT_ID}`, seed);
    this.addMember('see_iu:users', DEV_STUDENT_ID);
  }
}
