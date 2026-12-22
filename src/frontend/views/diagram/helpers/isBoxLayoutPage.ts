import { BOX_MAX_ROW_RATIO, BOX_MIN_CODE_LINES } from '~/frontend/views/diagram/constants';
import { extractCourseCodes } from './extractCourseCodes';

// "mã + tên + số tín chỉ": sau mã có chữ rồi kết thúc bằng số tín chỉ (trước mã kế tiếp hoặc hết dòng).
const TABLE_ROW_PATTERN = /[A-Z]{2,5}\d{3,5}(?:IU)?(?:(?![A-Z]{2,5}\d{3}).)*?\p{L}{3}(?:(?![A-Z]{2,5}\d{3}).)*?\D\d{1,2}(?:credits?|TC)?(?=$|[A-Z]{2,5}\d{3})/u;

// Tiêu đề mục mô tả ("MA024IU 4 credits") và dòng tiên quyết của phần chữ: không tính là dòng của sơ đồ.
const DESCRIPTION_LINE_PATTERN = /^(?:pre|co)-?requisite|^[A-Z]{2,5}\d{3,5}(?:IU)?(?:&[A-Z]{2,5}\d{3,5}(?:IU)?)*\d{1,2}credits?$/i;

function isDiagramCodeLine(line: string): boolean {
  const compact = line.replace(/\s/g, '');
  if (DESCRIPTION_LINE_PATTERN.test(compact)) {
    return false;
  }
  return extractCourseCodes(compact).length > 0;
}

function isTableRow(line: string): boolean {
  const compact = line.replace(/\s/g, '');
  return TABLE_ROW_PATTERN.test(compact);
}

// Sơ đồ hộp: dòng có mã môn nhưng hiếm khi đủ tên và tín chỉ, lớp chữ không đáng tin.
export function isBoxLayoutPage(lines: string[]): boolean {
  const codeLines = lines.filter(isDiagramCodeLine);
  if (codeLines.length < BOX_MIN_CODE_LINES) {
    return false;
  }
  const rowLines = codeLines.filter(isTableRow);
  return rowLines.length / codeLines.length < BOX_MAX_ROW_RATIO;
}
