import type { CourseCategory } from '~/shared/types/extraction';

export const MAX_UPLOAD_MB = 4;
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;
export const ALLOWED_MIME_TYPES: string[] = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];
export const ALLOWED_EXTENSIONS: string[] = ['pdf', 'png', 'jpg', 'jpeg', 'webp'];
export const FILE_ACCEPT = '.pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp';

export const PRIVACY_NOTICE = 'Nội dung được gửi tới Google (Gemini) để đọc dữ liệu. Hệ thống không lưu file gốc, chỉ lưu dữ liệu bạn xác nhận.';
export const READING_HINT = 'Thường mất 5–40 giây.';

export const CATEGORY_LABELS: Record<CourseCategory, string> = {
  general: 'Đại cương',
  major: 'Chuyên ngành',
  skill: 'Kỹ năng',
  lab_project: 'Thí nghiệm / Đồ án',
  language: 'Ngoại ngữ',
  non_accumulated: 'Không tích lũy',
  elective: 'Tự chọn',
  other: 'Khác',
};

export const KIND_LABELS = {
  curriculum: 'Sơ đồ đào tạo',
  timetable: 'Thời khóa biểu',
  unknown: 'Không rõ',
} as const;

export const DAY_TITLES: Record<number, { vi: string; en: string }> = {
  2: { vi: 'Thứ Hai', en: 'Mon' },
  3: { vi: 'Thứ Ba', en: 'Tue' },
  4: { vi: 'Thứ Tư', en: 'Wed' },
  5: { vi: 'Thứ Năm', en: 'Thur' },
  6: { vi: 'Thứ Sáu', en: 'Fri' },
  7: { vi: 'Thứ Bảy', en: 'Sat' },
  8: { vi: 'Chủ nhật', en: 'Sun' },
};

export const TIMETABLE_MIN_DAY = 2;
export const TIMETABLE_MAX_DAY = 8;
export const TIMETABLE_MAX_PERIOD = 16;
export const TIMETABLE_MAX_PERIOD_COUNT = 8;
export const NEW_SESSION_DAY = 2;
export const NEW_SESSION_START_PERIOD = 1;
export const NEW_SESSION_PERIOD_COUNT = 1;

export const QUOTA_UNLIMITED_TEXT = 'Chế độ local: không giới hạn lượt';
export const SAVED_REPLACE_NOTE_FILE = 'Tải file mới sẽ thay thế bản này khi bạn bấm Xác nhận.';
export const SAVED_REPLACE_NOTE_PASTE = 'Dán mới sẽ thay thế bản này khi bạn bấm Xác nhận.';
