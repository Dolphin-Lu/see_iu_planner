import 'server-only';
import type { OtpPurpose, OtpRecord } from '~/shared/types/api';

// Mã OTP lưu theo (MSSV, mục đích): mã quên mật khẩu không dùng được để đăng ký và ngược lại.
export interface OtpRepository {
  // Ghi đè bản ghi cũ; hạn dùng tính từ sentAt.
  save(studentId: string, purpose: OtpPurpose, record: OtpRecord): Promise<void>;
  // Trả null nếu không có hoặc đã hết hạn.
  find(studentId: string, purpose: OtpPurpose): Promise<OtpRecord | null>;
  // Tăng số lần thử nguyên tử. Trả số lần sau khi tăng, hoặc 0 nếu không còn mã hợp lệ.
  bumpAttempts(studentId: string, purpose: OtpPurpose): Promise<number>;
  remove(studentId: string, purpose: OtpPurpose): Promise<void>;
}
