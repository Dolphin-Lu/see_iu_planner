import 'server-only';
import type { ProgressData } from '~/shared/types/api';

export interface ProgressRepository {
  find(studentId: string): Promise<ProgressData | null>;
  save(studentId: string, data: ProgressData): Promise<void>;
}
