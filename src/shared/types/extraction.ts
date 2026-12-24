export const COURSE_CATEGORIES = [
  'general',
  'major',
  'skill',
  'lab_project',
  'language',
  'non_accumulated',
  'elective',
  'other',
] as const;

export type CourseCategory = (typeof COURSE_CATEGORIES)[number];

export type ExtractionKind = 'curriculum' | 'timetable' | 'unknown';

export type ExtractionStatus = 'pending' | 'confirmed';

export interface CurriculumCourse {
  code: string;
  name: string;
  credits: number;
  prerequisites: string[];
  corequisites: string[];
  // Môn phải học trước nhưng không cần đậu (handbook CNTT gọi là "Previous").
  previousCourses?: string[];
  category: CourseCategory;
  electiveGroup: string | null;
  note: string | null;
  // true khi mã môn không đúng luật (hoặc trống): giữ lại để người dùng sửa, chưa cho xác nhận.
  codeInvalid?: boolean;
  // true với dòng giữ chỗ môn tự chọn (mã EEAC--IU, XX---IU hoặc không mã): hợp lệ, hiện nhãn "Tự chọn".
  isElectiveSlot?: boolean;
  // true khi môn có thật trong handbook nhưng không có mã (vd Military Training): hợp lệ, hiện nhãn "Không mã".
  hasNoCode?: boolean;
}

export interface CurriculumSemester {
  label: string;
  order: number;
  courses: CurriculumCourse[];
}

export interface CurriculumData {
  program: string | null;
  cohort: string | null;
  semesters: CurriculumSemester[];
  // Tên các chương trình thấy trong tài liệu (để báo khi tài liệu có nhiều chương trình).
  programsFound?: string[];
  // Chương trình đã đọc có khớp gợi ý ngành của người dùng hay không (do Gemini báo; null khi không có gợi ý).
  matchesHint?: boolean | null;
}

export interface TimetableSession {
  courseCode: string;
  courseName: string;
  group: string | null;
  credits: number | null;
  classId: string | null;
  dayOfWeek: number;
  startPeriod: number;
  periodCount: number;
  room: string | null;
  startDate: string | null;
  endDate: string | null;
}

// Buoi hoc chua xep duoc vao luoi (thieu/mo ho thu hoac tiet, hoac nam ngoai tiet 1-12). Chi nam o ban nhap tren trinh duyet.
export interface UnplacedSession {
  courseCode: string;
  courseName: string;
  group: string | null;
  credits: number | null;
  classId: string | null;
  dayOfWeek: number | null;
  startPeriod: number | null;
  periodCount: number | null;
  startTime: string | null;
  endTime: string | null;
  room: string | null;
  startDate: string | null;
  endDate: string | null;
  reason: string;
}

export interface TimetableData {
  term: string | null;
  sessions: TimetableSession[];
  unplaced?: UnplacedSession[];
}

// Trạng thái chờ chọn chương trình (chỉ lưu trong bản pending ở máy chủ, không gửi ra trình duyệt).
export interface ProgramChoiceMeta {
  textHash: string;
  programs: string[];
  retriesUsed: number;
}

export interface ExtractionData {
  kind: ExtractionKind;
  confidence: number;
  warnings: string[];
  curriculum?: CurriculumData;
  timetable?: TimetableData;
  choice?: ProgramChoiceMeta;
}

export interface ExtractionRecord {
  id: string;
  ownerId: string;
  kind: ExtractionKind;
  data: ExtractionData;
  status: ExtractionStatus;
  createdAt: string;
  updatedAt: string;
  expiresAt: string | null;
}

// Ban ghi gui ra cho client: khong kem ownerId.
export interface ExtractionPublicRecord {
  id: string;
  kind: ExtractionKind;
  data: ExtractionData;
  status: ExtractionStatus;
  createdAt: string;
  updatedAt: string;
  expiresAt: string | null;
}

export interface ExtractionSummary {
  id: string;
  kind: ExtractionKind;
  status: ExtractionStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ExtractQuota {
  limit: number;
  used: number;
  remaining: number;
  resetsAt: string | null;
  unlimited: boolean;
}

export interface ExtractApiBody {
  ok: boolean;
  error?: string;
  extractionId?: string | null;
  data?: ExtractionData;
  warnings?: string[];
  record?: ExtractionPublicRecord;
  items?: ExtractionSummary[];
  quota?: ExtractQuota;
  // Tài liệu có nhiều chương trình và không khớp gợi ý: người dùng chọn một tên rồi gửi lại (đọc lại miễn phí).
  programChoice?: { programs: string[] };
}

export interface ExtractApiResult {
  status: number;
  body: ExtractApiBody;
}
