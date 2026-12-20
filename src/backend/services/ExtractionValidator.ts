import 'server-only';
import {
  COURSE_CODE_PATTERN,
  DATE_PATTERN,
  MAX_CODE_LENGTH,
  MAX_COURSES_PER_SEMESTER,
  MAX_CREDITS,
  MAX_DAY_OF_WEEK,
  MAX_ELECTIVE_GROUP_LENGTH,
  MAX_LABEL_LENGTH,
  MAX_LINKS_PER_COURSE,
  MAX_NAME_LENGTH,
  MAX_NOTE_LENGTH,
  MAX_PERIOD,
  MAX_PERIOD_COUNT,
  MAX_SEMESTERS,
  MAX_SESSIONS,
  MAX_SHORT_TEXT_LENGTH,
  MAX_WARNING_LENGTH,
  MAX_WARNINGS,
  MIN_DAY_OF_WEEK,
} from '~/backend/config/extractConfig';
import { TextSanitizer } from '~/backend/infra/TextSanitizer';
import { WarningGrouper } from '~/backend/infra/WarningGrouper';
import {
  COURSE_CATEGORIES,
  type CourseCategory,
  type CurriculumCourse,
  type CurriculumData,
  type CurriculumSemester,
  type ExtractionData,
  type ExtractionKind,
  type TimetableData,
  type TimetableSession,
} from '~/shared/types/extraction';

// Danh muc mon chuan (ma mon -> tin chi) de doi chieu handbook. Chua co thi truyen vao rong.
export type ReferenceCatalog = Map<string, number>;

export interface ValidationOutcome {
  data: ExtractionData | null;
  errors: string[];
}

type UnknownRecord = Record<string, unknown>;

class Report {
  readonly warnings: string[] = [];
  readonly errors: string[] = [];
}

export class ExtractionValidator {
  private readonly sanitizer = new TextSanitizer();
  private readonly grouper = new WarningGrouper();

  constructor(private readonly reference: ReferenceCatalog = new Map()) {}

  validate(raw: unknown): ValidationOutcome {
    const report = new Report();
    const root = this.asRecord(raw);
    if (!root) {
      report.errors.push('Dữ liệu không phải đối tượng JSON.');
      return { data: null, errors: report.errors };
    }
    const kind = this.readKind(root.kind);
    if (!kind) {
      report.errors.push('Loại tài liệu (kind) không hợp lệ.');
      return { data: null, errors: report.errors };
    }
    const data = this.buildData(kind, root, report);
    data.warnings = this.finishWarnings(root.warnings, report.warnings);
    return { data, errors: report.errors };
  }

  private buildData(kind: ExtractionKind, root: UnknownRecord, report: Report): ExtractionData {
    const data: ExtractionData = { kind, confidence: this.readConfidence(root.confidence), warnings: [] };
    if (kind === 'curriculum') {
      data.curriculum = this.readCurriculum(root.curriculum, report);
    }
    if (kind === 'timetable') {
      data.timetable = this.readTimetable(root.timetable, report);
    }
    return data;
  }

  private readKind(value: unknown): ExtractionKind | null {
    if (value === 'curriculum' || value === 'timetable' || value === 'unknown') {
      return value;
    }
    return null;
  }

  private readConfidence(value: unknown): number {
    if (typeof value !== 'number' || Number.isNaN(value)) {
      return 0;
    }
    return Math.min(1, Math.max(0, value));
  }

  private finishWarnings(aiWarnings: unknown, ownWarnings: string[]): string[] {
    const combined: string[] = [];
    if (Array.isArray(aiWarnings)) {
      for (const item of aiWarnings) {
        const text = this.sanitizer.clean(item, MAX_WARNING_LENGTH);
        if (text) {
          combined.push(text);
        }
      }
    }
    combined.push(...ownWarnings);
    const grouped = this.grouper.group(combined);
    return grouped.slice(0, MAX_WARNINGS);
  }

  // ---------- curriculum ----------

  private readCurriculum(raw: unknown, report: Report): CurriculumData {
    const record = this.asRecord(raw);
    const empty: CurriculumData = { program: null, cohort: null, semesters: [] };
    if (!record) {
      report.errors.push('Thiếu phần curriculum.');
      return empty;
    }
    const semesters = this.readSemesters(record.semesters, report);
    const program = this.sanitizer.clean(record.program, MAX_NAME_LENGTH);
    const cohort = this.sanitizer.clean(record.cohort, MAX_SHORT_TEXT_LENGTH);
    this.checkLinks(semesters, report);
    return { program, cohort, semesters };
  }

  private readSemesters(raw: unknown, report: Report): CurriculumSemester[] {
    if (!Array.isArray(raw)) {
      report.errors.push('Danh sách học kỳ (semesters) không hợp lệ.');
      return [];
    }
    const seenCodes = new Set<string>();
    const semesters: CurriculumSemester[] = [];
    const limited = raw.slice(0, MAX_SEMESTERS);
    for (let index = 0; index < limited.length; index += 1) {
      const semester = this.readSemester(limited[index], index, seenCodes, report);
      if (semester) {
        semesters.push(semester);
      }
    }
    return semesters;
  }

  private readSemester(raw: unknown, index: number, seenCodes: Set<string>, report: Report): CurriculumSemester | null {
    const record = this.asRecord(raw);
    if (!record || !Array.isArray(record.courses)) {
      report.errors.push(`Học kỳ thứ ${index + 1} không hợp lệ.`);
      return null;
    }
    const label = this.sanitizer.clean(record.label, MAX_LABEL_LENGTH) || `Học kỳ ${index + 1}`;
    const order = this.readOrder(record.order, index);
    const courses: CurriculumCourse[] = [];
    const limited = record.courses.slice(0, MAX_COURSES_PER_SEMESTER);
    for (const rawCourse of limited) {
      const course = this.readCourse(rawCourse, label, seenCodes, report);
      if (course) {
        courses.push(course);
      }
    }
    return { label, order, courses };
  }

  private readOrder(value: unknown, index: number): number {
    if (typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= MAX_SEMESTERS) {
      return value;
    }
    return index + 1;
  }

  private readCourse(raw: unknown, semesterLabel: string, seenCodes: Set<string>, report: Report): CurriculumCourse | null {
    const record = this.asRecord(raw);
    if (!record) {
      report.errors.push(`Có môn không hợp lệ trong "${semesterLabel}".`);
      return null;
    }
    const code = this.readCode(record.code);
    if (!code) {
      report.errors.push(`Mã môn không hợp lệ trong "${semesterLabel}".`);
      return null;
    }
    if (seenCodes.has(code)) {
      report.errors.push(`Mã môn ${code} bị trùng.`);
      return null;
    }
    const credits = this.readCredits(record.credits);
    if (credits === null) {
      report.errors.push(`Tín chỉ của ${code} không hợp lệ (cần số từ 0 đến ${MAX_CREDITS}).`);
      return null;
    }
    seenCodes.add(code);
    this.checkAgainstReference(code, credits, report);
    return {
      code,
      name: this.sanitizer.clean(record.name, MAX_NAME_LENGTH) || code,
      credits,
      prerequisites: this.readCodeList(record.prerequisites, code, report),
      corequisites: this.readCodeList(record.corequisites, code, report),
      category: this.readCategory(record.category, code, report),
      electiveGroup: this.sanitizer.clean(record.electiveGroup, MAX_ELECTIVE_GROUP_LENGTH),
      note: this.sanitizer.clean(record.note, MAX_NOTE_LENGTH),
    };
  }

  private readCategory(value: unknown, code: string, report: Report): CourseCategory {
    if (value === undefined || value === null) {
      return 'other';
    }
    const found = COURSE_CATEGORIES.find((category) => category === value);
    if (found) {
      return found;
    }
    report.warnings.push(`Nhóm môn của ${code} không hợp lệ, đã đổi thành "other".`);
    return 'other';
  }

  private readCodeList(raw: unknown, ownerCode: string, report: Report): string[] {
    if (!Array.isArray(raw)) {
      return [];
    }
    const codes: string[] = [];
    const limited = raw.slice(0, MAX_LINKS_PER_COURSE);
    for (const item of limited) {
      const code = this.readCode(item);
      if (!code) {
        report.warnings.push(`Mã tiên quyết/song hành của ${ownerCode} không hợp lệ, đã bỏ.`);
        continue;
      }
      if (!codes.includes(code)) {
        codes.push(code);
      }
    }
    return codes;
  }

  private checkLinks(semesters: CurriculumSemester[], report: Report): void {
    const known = new Set<string>();
    for (const semester of semesters) {
      for (const course of semester.courses) {
        known.add(course.code);
      }
    }
    for (const semester of semesters) {
      for (const course of semester.courses) {
        this.warnMissingLinks(course.code, course.prerequisites, 'tiên quyết', known, report);
        this.warnMissingLinks(course.code, course.corequisites, 'song hành', known, report);
      }
    }
  }

  private warnMissingLinks(code: string, links: string[], label: string, known: Set<string>, report: Report): void {
    for (const link of links) {
      if (!known.has(link)) {
        report.warnings.push(`Môn ${code} có ${label} ${link} nhưng ${link} không có trong tài liệu.`);
      }
    }
  }

  private checkAgainstReference(code: string, credits: number, report: Report): void {
    if (this.reference.size === 0) {
      return;
    }
    const referenceCredits = this.reference.get(code);
    if (referenceCredits === undefined) {
      report.warnings.push(`Mã môn ${code} lệch handbook: không có trong handbook.`);
      return;
    }
    if (referenceCredits !== credits) {
      report.warnings.push(`Tín chỉ của ${code} lệch handbook (tài liệu ${credits}, handbook ${referenceCredits}).`);
    }
  }

  // ---------- timetable ----------

  private readTimetable(raw: unknown, report: Report): TimetableData {
    const record = this.asRecord(raw);
    const empty: TimetableData = { term: null, sessions: [] };
    if (!record || !Array.isArray(record.sessions)) {
      report.errors.push('Thiếu phần timetable.');
      return empty;
    }
    const sessions: TimetableSession[] = [];
    const limited = record.sessions.slice(0, MAX_SESSIONS);
    for (const rawSession of limited) {
      const session = this.readSession(rawSession, report);
      if (session) {
        sessions.push(session);
      }
    }
    this.warnMissingSessionCodes(sessions, report);
    this.checkOverlaps(sessions, report);
    const term = this.sanitizer.clean(record.term, MAX_SHORT_TEXT_LENGTH);
    return { term, sessions };
  }

  private readSession(raw: unknown, report: Report): TimetableSession | null {
    const record = this.asRecord(raw);
    if (!record) {
      report.errors.push('Có dòng thời khóa biểu không hợp lệ.');
      return null;
    }
    const courseCode = this.readSessionCode(record.courseCode);
    const label = courseCode || '(chưa có mã)';
    const dayOfWeek = this.readIntInRange(record.dayOfWeek, MIN_DAY_OF_WEEK, MAX_DAY_OF_WEEK);
    const startPeriod = this.readIntInRange(record.startPeriod, 1, MAX_PERIOD);
    const periodCount = this.readIntInRange(record.periodCount, 1, MAX_PERIOD_COUNT);
    if (dayOfWeek === null || startPeriod === null || periodCount === null) {
      report.errors.push(`Thứ/tiết của ${label} không hợp lệ.`);
      return null;
    }
    if (startPeriod + periodCount - 1 > MAX_PERIOD) {
      report.warnings.push(`Môn ${label} kéo dài quá tiết ${MAX_PERIOD}.`);
    }
    const credits = this.readCredits(record.credits);
    return {
      courseCode,
      courseName: this.sanitizer.clean(record.courseName, MAX_NAME_LENGTH) || courseCode,
      group: this.sanitizer.clean(record.group, MAX_SHORT_TEXT_LENGTH),
      credits,
      classId: this.sanitizer.clean(record.classId, MAX_SHORT_TEXT_LENGTH),
      dayOfWeek,
      startPeriod,
      periodCount,
      room: this.sanitizer.clean(record.room, MAX_SHORT_TEXT_LENGTH),
      startDate: this.readDate(record.startDate, label, report),
      endDate: this.readDate(record.endDate, label, report),
    };
  }

  private readDate(value: unknown, courseCode: string, report: Report): string | null {
    if (value === null || value === undefined) {
      return null;
    }
    if (typeof value !== 'string' || !DATE_PATTERN.test(value)) {
      report.warnings.push(`Ngày của ${courseCode} sai định dạng, đã bỏ.`);
      return null;
    }
    const parsed = Date.parse(`${value}T00:00:00Z`);
    if (Number.isNaN(parsed)) {
      report.warnings.push(`Ngày của ${courseCode} không tồn tại, đã bỏ.`);
      return null;
    }
    return value;
  }

  // Buoi thieu/sai ma mon van duoc giu lai (de nguoi dung tu nhap); chi them MOT canh bao gop.
  private warnMissingSessionCodes(sessions: TimetableSession[], report: Report): void {
    const missing = sessions.filter((session) => !COURSE_CODE_PATTERN.test(session.courseCode)).length;
    if (missing === 0) {
      return;
    }
    report.warnings.push(`Có ${missing} buổi học chưa có mã môn hợp lệ, hãy nhập mã môn.`);
  }

  private checkOverlaps(sessions: TimetableSession[], report: Report): void {
    for (let first = 0; first < sessions.length; first += 1) {
      for (let second = first + 1; second < sessions.length; second += 1) {
        const left = sessions[first];
        const right = sessions[second];
        const hasCodes = COURSE_CODE_PATTERN.test(left.courseCode) && COURSE_CODE_PATTERN.test(right.courseCode);
        if (hasCodes && this.isOverlapping(left, right)) {
          report.warnings.push(`${left.courseCode} và ${right.courseCode} trùng giờ (thứ ${left.dayOfWeek}).`);
        }
      }
    }
  }

  private isOverlapping(left: TimetableSession, right: TimetableSession): boolean {
    if (left.dayOfWeek !== right.dayOfWeek) {
      return false;
    }
    const leftEnd = left.startPeriod + left.periodCount - 1;
    const rightEnd = right.startPeriod + right.periodCount - 1;
    const periodsOverlap = left.startPeriod <= rightEnd && right.startPeriod <= leftEnd;
    if (!periodsOverlap) {
      return false;
    }
    return this.datesOverlap(left, right);
  }

  private datesOverlap(left: TimetableSession, right: TimetableSession): boolean {
    if (!left.startDate || !left.endDate || !right.startDate || !right.endDate) {
      return true;
    }
    return left.startDate <= right.endDate && right.startDate <= left.endDate;
  }

  // ---------- helpers ----------

  private readCode(value: unknown): string | null {
    if (typeof value !== 'string') {
      return null;
    }
    const code = value.trim().toUpperCase();
    if (code.length > MAX_CODE_LENGTH) {
      return null;
    }
    if (!COURSE_CODE_PATTERN.test(code)) {
      return null;
    }
    return code;
  }

  // Ma mon cua buoi hoc: hop le thi chuan hoa; khong hop le thi giu nguyen chu AI doc (co the rong) de nguoi dung sua.
  private readSessionCode(value: unknown): string {
    const valid = this.readCode(value);
    if (valid) {
      return valid;
    }
    if (typeof value !== 'string') {
      return '';
    }
    return value.trim().toUpperCase().slice(0, MAX_CODE_LENGTH);
  }

  private readCredits(value: unknown): number | null {
    if (typeof value !== 'number' || Number.isNaN(value)) {
      return null;
    }
    if (value < 0 || value > MAX_CREDITS) {
      return null;
    }
    return value;
  }

  private readIntInRange(value: unknown, min: number, max: number): number | null {
    if (typeof value !== 'number' || !Number.isInteger(value)) {
      return null;
    }
    if (value < min || value > max) {
      return null;
    }
    return value;
  }

  private asRecord(value: unknown): UnknownRecord | null {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      return null;
    }
    return value as UnknownRecord;
  }
}
