import type { ExtractionData } from '~/shared/types/extraction';
import { countInvalidCourseCodes } from './countInvalidCourseCodes';

const SERVER_INVALID_CODE_WARNING = /^Có \d+ môn chưa có mã hợp lệ/;

// Cảnh báo hiển thị: sơ đồ thì dòng "N môn chưa có mã hợp lệ" tính lại theo bản nháp hiện tại, bỏ dòng cũ của máy chủ.
export function buildDisplayWarnings(data: ExtractionData): string[] {
  if (data.kind !== 'curriculum') {
    return data.warnings;
  }
  const kept = data.warnings.filter((warning) => !SERVER_INVALID_CODE_WARNING.test(warning));
  const semesters = data.curriculum?.semesters ?? [];
  const courses = semesters.flatMap((semester) => semester.courses);
  const count = countInvalidCourseCodes(courses);
  if (count > 0) {
    kept.push(`Có ${count} môn chưa có mã hợp lệ (tô đỏ), hãy nhập mã môn hoặc xóa môn đó.`);
  }
  return kept;
}
