import 'server-only';

export interface LoginAttemptRepository {
  countFailures(studentId: string): Promise<number>;
  // Cua so tinh tu lan sai dau tien; khong keo dai them khi sai tiep.
  recordFailure(studentId: string): Promise<void>;
  clear(studentId: string): Promise<void>;
}
