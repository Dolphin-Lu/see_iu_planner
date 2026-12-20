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
  category: CourseCategory;
  electiveGroup: string | null;
  note: string | null;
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

export interface TimetableData {
  term: string | null;
  sessions: TimetableSession[];
}

export interface ExtractionData {
  kind: ExtractionKind;
  confidence: number;
  warnings: string[];
  curriculum?: CurriculumData;
  timetable?: TimetableData;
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
}

export interface ExtractApiResult {
  status: number;
  body: ExtractApiBody;
}
