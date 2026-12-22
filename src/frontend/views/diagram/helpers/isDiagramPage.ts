import { DIAGRAM_PAGE_MIN_CODES } from '~/frontend/views/diagram/constants';
import { extractCourseCodes } from './extractCourseCodes';

// Trang sơ đồ: đủ nhiều mã môn khác nhau và có chữ học kỳ/năm học.
// Vài file có chữ ẩn đè lên nhau ("YYEEAARR") nên nhận thêm theo tiêu đề chương trình.
export function isDiagramPage(lines: string[]): boolean {
  const codes = new Set(lines.flatMap(extractCourseCodes));
  if (codes.size < DIAGRAM_PAGE_MIN_CODES) {
    return false;
  }
  const compact = lines.join('').replace(/\s/g, '').normalize('NFC').toLowerCase();
  return /semester|sem1|year[1-5]|họckỳ|academicprogram|specializa/.test(compact);
}
