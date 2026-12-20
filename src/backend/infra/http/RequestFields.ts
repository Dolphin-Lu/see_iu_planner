import type { RequestBody } from '~/shared/types/api';

// Doc cac truong hay dung tu query/body: MSSV chuan hoa, chuoi da cat khoang trang.
export class RequestFields {
  static normalizeId(value: unknown): string {
    if (typeof value !== 'string') {
      return '';
    }
    return value.trim().toUpperCase();
  }

  static readStudentId(query: URLSearchParams, body: RequestBody): string {
    const raw = query.get('studentId') || body.studentId;
    return RequestFields.normalizeId(raw);
  }

  static readText(value: unknown): string {
    return String(value || '');
  }

  static readTrimmed(value: unknown): string {
    return String(value || '').trim();
  }
}
