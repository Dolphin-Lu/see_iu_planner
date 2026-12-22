export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const MULTIPART_OVERHEAD_BYTES = 64 * 1024;
export const MAX_JSON_BODY_BYTES = 1024 * 1024;
export const MAX_PASTE_CHARS = 20000;
export const MAX_PASTE_BODY_BYTES = 64 * 1024;
export const EXTRACT_LIMIT_PER_WINDOW = 3;
export const EXTRACT_WINDOW_SECONDS = 2592000;
export const PENDING_TTL_SECONDS = 3600;
export const GEMINI_TIMEOUT_MS = 45000;
export const GEMINI_DEFAULT_MODEL = 'gemini-3.5-flash-lite';
// Google quá tải (503) hoặc bận (429, 500): thử lại model chính một lần rồi chuyển sang model dự phòng.
export const GEMINI_FALLBACK_MODELS = ['gemini-3.1-flash-lite', 'gemini-3.5-flash'];
export const GEMINI_RETRY_DELAY_MS = 800;
// Tổng thời gian cho mọi lần thử, phải nhỏ hơn maxDuration (60 giây) của route.
export const GEMINI_TOTAL_BUDGET_MS = 52000;
export const GEMINI_MIN_ATTEMPT_MS = 5000;
export const GEMINI_MAX_OUTPUT_TOKENS = 32768;
export const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
export const EXTRACTION_ID_BYTES = 16;
export const EXTRACTION_ID_PATTERN = /^[A-Za-z0-9_-]{22}$/;
export { COURSE_CODE_PATTERN, MAX_CODE_LENGTH } from '~/shared/constants/courseCode';
export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
export const MAX_NAME_LENGTH = 120;
export const MAX_NOTE_LENGTH = 300;
export const MAX_LABEL_LENGTH = 80;
export const MAX_ELECTIVE_GROUP_LENGTH = 80;
export const MAX_SHORT_TEXT_LENGTH = 60;
export const MAX_WARNING_LENGTH = 300;
export const MAX_WARNINGS = 100;
export const MAX_SEMESTERS = 20;
export const MAX_COURSES_PER_SEMESTER = 40;
export const MAX_LINKS_PER_COURSE = 12;
export const MAX_SESSIONS = 200;
export const MAX_CREDITS = 12;
export const MAX_PERIOD = 16;
export const MAX_PERIOD_COUNT = 8;
export const MIN_DAY_OF_WEEK = 2;
export const MAX_DAY_OF_WEEK = 8;

// Giáo trình (sơ đồ) đọc từ chữ trích sẵn trong PDF: dài hơn ô dán thời khóa biểu.
export const MAX_CURRICULUM_TEXT_CHARS = 60000;
export const MAX_CURRICULUM_BODY_BYTES = 256 * 1024;
export const MAX_PROGRAMS_FOUND = 10;
export const MAX_PROGRAM_HINT_CHARS = 160;
export const MAX_FREE_REREADS = 3;
