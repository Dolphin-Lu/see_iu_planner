import 'server-only';
import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import { request as requestErrors } from '~/backend/constants/errors';
import { AppError } from '~/backend/errors/AppError';

interface DatabaseFailure {
  code?: string;
}

// Gom cach tao client Supabase (khoa secret, chi server) va cach doi loi DB thanh AppError chung chung.
export class SupabaseGateway {
  static createClient(url: string, secretKey: string): SupabaseClient {
    const options = { auth: { persistSession: false, autoRefreshToken: false } };
    return createClient(url, secretKey, options);
  }

  // Khong lo chi tiet SQL/khoa: chi log ma ngan, tra loi 500 chung.
  static ensure(failure: DatabaseFailure | null, where: string): void {
    if (!failure) {
      return;
    }
    const shortCode = failure.code || 'unknown';
    console.error(`[SEE-IU] supabase loi ${where} (${shortCode})`);
    throw new AppError(requestErrors.INTERNAL);
  }
}
