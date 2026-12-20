import 'server-only';
import type { OtpRecord } from '~/shared/types/api';

export interface OtpRepository {
  save(studentId: string, record: OtpRecord): Promise<void>;
  find(studentId: string): Promise<OtpRecord | null>;
  remove(studentId: string): Promise<void>;
}
