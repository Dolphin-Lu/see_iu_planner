import 'server-only';

export interface QuotaUsage {
  used: number;
  // ISO cua luc cua so het han; null khi chua dung luot nao trong cua so hien tai.
  resetsAt: string | null;
}

export interface ExtractionQuotaRepository {
  // Cua so truot tinh tu lan dung dau. Tra false neu da het luot.
  tryConsume(studentId: string, limit: number, windowSeconds: number): Promise<boolean>;
  // Hoan lai mot luot (loi tu phia nha cung cap).
  refund(studentId: string): Promise<void>;
  usage(studentId: string): Promise<QuotaUsage>;
}
