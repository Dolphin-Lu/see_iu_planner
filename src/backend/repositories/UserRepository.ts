import 'server-only';
import type { AccountSummary, AuthRecord } from '~/shared/types/api';

export interface UserRepository {
  findAuth(studentId: string): Promise<AuthRecord | null>;
  // Tao moi hoac ghi de tai khoan (dung cho dang ky, doi mat khau, dong bo role).
  saveAuth(studentId: string, record: AuthRecord): Promise<void>;
  // Cho trang admin: lay tu bang users, da sap xep theo MSSV.
  listAccounts(): Promise<AccountSummary[]>;
}
