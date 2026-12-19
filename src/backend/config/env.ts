import 'server-only';
import type { KeyValueStore } from '../infra/KeyValueStore';
import { MemoryStore } from '../infra/MemoryStore';
import { RedisStore } from '../infra/RedisStore';

type StoreHolder = typeof globalThis & { __seeIuStore?: KeyValueStore };

export class Env {
  static get adminSecret(): string {
    return process.env.ADMIN_SECRET || 'SEEIU_ADMIN_2024';
  }

  static get resendApiKey(): string {
    return process.env.RESEND_API_KEY || '';
  }

  static get resendFromEmail(): string {
    return process.env.RESEND_FROM_EMAIL || 'SEE-IU Planner <onboarding@resend.dev>';
  }

  static get redisUrl(): string {
    return process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
  }

  static get redisToken(): string {
    return process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
  }

  // Singleton luu tren globalThis de khong bi tao lai khi hot reload.
  static getStore(): KeyValueStore {
    const holder = globalThis as StoreHolder;
    if (holder.__seeIuStore) {
      return holder.__seeIuStore;
    }
    holder.__seeIuStore = Env.createStore();
    return holder.__seeIuStore;
  }

  private static createStore(): KeyValueStore {
    const url = Env.redisUrl;
    const token = Env.redisToken;
    if (url && token) {
      return new RedisStore(url, token);
    }
    console.warn('[SEE-IU] Đang dùng MemoryStore (thiếu biến Redis). Chỉ dùng khi dev/test.');
    return new MemoryStore();
  }
}
