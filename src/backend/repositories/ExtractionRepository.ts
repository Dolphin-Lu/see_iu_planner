import 'server-only';
import type { ExtractionRecord } from '~/shared/types/extraction';

// Giao dien luu ban trich xuat. Pha sau co the viet them SupabaseExtractionRepository ma khong sua service.
export interface ExtractionRepository {
  // ttlSeconds co gia tri thi ban ghi tu het han (dung cho ban pending).
  save(record: ExtractionRecord, ttlSeconds?: number): Promise<void>;
  find(ownerId: string, id: string): Promise<ExtractionRecord | null>;
  listByOwner(ownerId: string): Promise<ExtractionRecord[]>;
  remove(ownerId: string, id: string): Promise<void>;
  // Nguyen tu: dua ban pending len confirmed va xoa ban confirmed cu cung loai. Tra null neu khong con pending.
  confirm(record: ExtractionRecord): Promise<ExtractionRecord | null>;
  // Ghi de ban thoi khoa bieu da xac nhan cua chu nay (khong co thi tao moi). Moi tai khoan chi giu mot ban.
  saveConfirmedTimetable(record: ExtractionRecord): Promise<ExtractionRecord>;
  // Don cac ban pending da het han cua chu nay.
  purgeExpiredPending(ownerId: string): Promise<void>;
}
