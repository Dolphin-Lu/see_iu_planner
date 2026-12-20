import { PASTE_MAX_CHARS } from '~/frontend/views/timetable/constants';

// Tra ve cau bao loi tieng Viet, hoac null neu noi dung hop le.
export function validatePasteText(text: string): string | null {
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return 'Chưa có nội dung. Hãy dán thông tin học phần đã đăng ký.';
  }
  if (text.length > PASTE_MAX_CHARS) {
    return `Nội dung quá dài (tối đa ${PASTE_MAX_CHARS} ký tự).`;
  }
  return null;
}
