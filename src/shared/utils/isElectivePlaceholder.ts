const PLACEHOLDER_CODE_PATTERN = /^[A-Z]{2,5}-+[A-Z]{0,3}$/;
const ELECTIVE_NAME_PATTERN = /elective/i;

// Dòng giữ chỗ môn tự chọn trong handbook: mã dạng EEAC--IU / XX---IU, hoặc không có mã mà tên chứa "Elective".
// Không phải lỗi đọc: giữ nguyên mã giữ chỗ, không bắt người dùng sửa.
export function isElectivePlaceholder(rawCode: string, name: string): boolean {
  const code = rawCode.trim().toUpperCase();
  if (code === '') {
    return ELECTIVE_NAME_PATTERN.test(name);
  }
  return PLACEHOLDER_CODE_PATTERN.test(code);
}
