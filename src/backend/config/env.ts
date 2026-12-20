import 'server-only';
import { MIN_JWT_SECRET_LENGTH } from './authConfig';
import { ConfigError } from './ConfigError';
import { GEMINI_DEFAULT_MODEL } from './extractConfig';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { KeyValueStore } from '~/backend/infra/KeyValueStore';
import { MemoryStore } from '~/backend/infra/MemoryStore';
import { SupabaseGateway } from '~/backend/infra/SupabaseGateway';

type StoreHolder = typeof globalThis & { __seeIuStore?: KeyValueStore; __seeIuSupabase?: SupabaseClient };

export type StoreDriver = 'supabase' | 'memory';
export type AppEnv = 'local' | 'production';

export class Env {
  static get isProduction(): boolean {
    return process.env.NODE_ENV === 'production';
  }

  // APP_ENV = 'local' | 'production'. Khong dat: 'production' khi NODE_ENV=production, nguoc lai 'local'.
  static get appEnv(): AppEnv {
    const raw = (process.env.APP_ENV || '').trim().toLowerCase();
    if (raw === 'local') {
      return 'local';
    }
    if (raw === 'production') {
      return 'production';
    }
    if (raw) {
      throw new ConfigError('APP_ENV chỉ nhận "local" hoặc "production".');
    }
    if (Env.isProduction) {
      return 'production';
    }
    return 'local';
  }

  // COOKIE_SAME_SITE: 'lax' (mac dinh) hoac 'none' (frontend o ten mien khac; cookie se kem Secure).
  static get cookieSameSite(): 'Lax' | 'None' {
    const raw = (process.env.COOKIE_SAME_SITE || 'lax').trim().toLowerCase();
    if (raw === 'none') {
      return 'None';
    }
    return 'Lax';
  }

  // Khong co gia tri mac dinh: thieu hoac qua ngan thi tu choi chay.
  static get jwtSecret(): string {
    const secret = process.env.AUTH_JWT_SECRET || '';
    if (!secret) {
      throw new ConfigError('Server chưa cấu hình AUTH_JWT_SECRET.');
    }
    if (secret.length < MIN_JWT_SECRET_LENGTH) {
      throw new ConfigError(`AUTH_JWT_SECRET phải dài tối thiểu ${MIN_JWT_SECRET_LENGTH} ký tự.`);
    }
    return secret;
  }

  static get adminStudentIds(): string[] {
    const raw = process.env.ADMIN_STUDENT_IDS || '';
    const parts = raw.split(',');
    const trimmed = parts.map((part) => part.trim().toUpperCase());
    return trimmed.filter((part) => part.length > 0);
  }

  static get brevoApiKey(): string {
    const primary = process.env.BREVO_API_KEY;
    const fallback = process.env.BREVO_API;
    return primary || fallback || '';
  }

  static get brevoSenderEmail(): string {
    return process.env.BREVO_SENDER_EMAIL || '';
  }

  static get brevoSenderName(): string {
    return process.env.BREVO_SENDER_NAME || 'SEE-IU Planner';
  }

  static get geminiApiKey(): string {
    const key = process.env.GEMINI_API_KEY || '';
    if (!key) {
      throw new ConfigError('Server chưa cấu hình GEMINI_API_KEY.');
    }
    return key;
  }

  static get geminiModel(): string {
    return process.env.GEMINI_MODEL || GEMINI_DEFAULT_MODEL;
  }

  static get supabaseUrl(): string {
    return (process.env.SUPABASE_URL || '').trim();
  }

  static get supabaseSecretKey(): string {
    return (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  }

  // STORE_DRIVER = 'supabase' | 'memory'. Khong dat: co du SUPABASE_URL va SUPABASE_SERVICE_ROLE_KEY thi 'supabase', khong thi 'memory'.
  static get storeDriver(): StoreDriver {
    const raw = (process.env.STORE_DRIVER || '').trim().toLowerCase();
    if (raw === 'memory') {
      return 'memory';
    }
    if (raw === 'supabase') {
      Env.requireSupabaseConfig();
      return 'supabase';
    }
    if (raw) {
      throw new ConfigError('STORE_DRIVER chỉ nhận "supabase" hoặc "memory".');
    }
    if (Env.supabaseUrl && Env.supabaseSecretKey) {
      return 'supabase';
    }
    return 'memory';
  }

  // Singleton luu tren globalThis de khong bi tao lai khi hot reload.
  static getSupabase(): SupabaseClient {
    const holder = globalThis as StoreHolder;
    if (holder.__seeIuSupabase) {
      return holder.__seeIuSupabase;
    }
    Env.requireSupabaseConfig();
    holder.__seeIuSupabase = SupabaseGateway.createClient(Env.supabaseUrl, Env.supabaseSecretKey);
    return holder.__seeIuSupabase;
  }

  // Store trong RAM, chi dung khi dev/test.
  static getStore(): KeyValueStore {
    const holder = globalThis as StoreHolder;
    if (holder.__seeIuStore) {
      return holder.__seeIuStore;
    }
    console.warn('[SEE-IU] Đang dùng MemoryStore (STORE_DRIVER=memory). Chỉ dùng khi dev/test.');
    holder.__seeIuStore = new MemoryStore();
    return holder.__seeIuStore;
  }

  private static requireSupabaseConfig(): void {
    if (!Env.supabaseUrl) {
      throw new ConfigError('Server chưa cấu hình SUPABASE_URL.');
    }
    if (!Env.supabaseSecretKey) {
      throw new ConfigError('Server chưa cấu hình SUPABASE_SERVICE_ROLE_KEY.');
    }
  }
}
