import 'server-only';
import {
  COURSE_CODE_PATTERN,
  DATE_PATTERN,
  MAX_CODE_LENGTH,
  MAX_COURSES_PER_SEMESTER,
  MAX_CREDITS,
  MAX_ELECTIVE_GROUP_LENGTH,
  MAX_LABEL_LENGTH,
  MAX_LINKS_PER_COURSE,
  MAX_NAME_LENGTH,
  MAX_NOTE_LENGTH,
  MAX_PROGRAMS_FOUND,
  MAX_SEMESTERS,
  MAX_SESSIONS,
  MAX_SHORT_TEXT_LENGTH,
  MAX_WARNING_LENGTH,
  MAX_WARNINGS,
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
  type UnplacedSession,
} from '~/shared/types/extraction';
import { isElectivePlaceholder } from '~/shared/utils/isElectivePlaceholder';
import { isSlotInGrid, slotsClash } from '~/shared/utils/timetableRules';
import { clockRangeToPeriods, parseWeekday, type PeriodSpan } from '~/shared/utils/parseTimetableInput';

// Danh muc mon chuan (ma mon -> tin chi) de doi chieu handbook. Chua co thi truyen vao rong.
export type ReferenceCatalog = Map<string, number>;

export interface ValidationOutcome {
  data: ExtractionData | null;
  errors: string[];
}

type UnknownRecord = Record<string, unknown>;

interface SessionReading {
  placed: TimetableSession | null;
  unplaced: UnplacedSession | null;
}

const MAX_TIME_TEXT_LENGTH = 12;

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
    const programsFound = this.readProgramsFound(record.programsFound);
    this.warnSeveralPrograms(semesters, program, programsFound, report);
    this.checkLinks(semesters, report);
    this.warnInvalidCodes(semesters, report);
    const matchesHint = typeof record.matchesHint === 'boolean' ? record.matchesHint : null;
    return { program, cohort, semesters, programsFound, matchesHint };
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
    const nonEmpty = semesters.filter((semester) => semester.courses.length > 0);
    nonEmpty.sort((left, right) => left.order - right.order);
    this.renumberSemesters(nonEmpty);
    return nonEmpty;
  }

  // Sau khi sắp xếp, đánh số lại 1, 2, 3... để thứ tự học kỳ luôn duy nhất và liên tục.
  private renumberSemesters(semesters: CurriculumSemester[]): void {
    for (let index = 0; index < semesters.length; index += 1) {
      semesters[index].order = index + 1;
    }
  }

  // Tên các chương trình thấy trong tài liệu (để hỏi người dùng chọn khi tài liệu có nhiều chương trình).
  private readProgramsFound(raw: unknown): string[] {
    if (!Array.isArray(raw)) {
      return [];
    }
    const names: string[] = [];
    for (const item of raw.slice(0, MAX_PROGRAMS_FOUND)) {
      const name = this.sanitizer.clean(item, MAX_NAME_LENGTH);
      if (name && !names.includes(name)) {
        names.push(name);
      }
    }
    return names;
  }

  // Một câu duy nhất: có sơ đồ mà tài liệu còn chương trình khác thì nhắc tên chương trình đã đọc.
  // Không có học kỳ nào thì để máy chủ hỏi người dùng chọn (không cảnh báo ở đây).
  private warnSeveralPrograms(semesters: CurriculumSemester[], program: string | null, names: string[], report: Report): void {
    if (semesters.length === 0 || names.length < 2) {
      return;
    }
    const readName = program ?? 'đã chọn';
    report.warnings.push(`Tài liệu có ${names.length} chương trình, đã đọc chương trình ${readName}. Nếu chưa đúng, hãy chọn lại trang.`);
  }

  private warnInvalidCodes(semesters: CurriculumSemester[], report: Report): void {
    let count = 0;
    for (const semester of semesters) {
      count += semester.courses.filter((course) => course.codeInvalid).length;
    }
    if (count > 0) {
      report.warnings.push(`Có ${count} môn chưa có mã hợp lệ (tô đỏ), hãy nhập mã môn hoặc xóa môn đó.`);
    }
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
    const validCode = this.readCode(record.code);
    const code = validCode || this.readSessionCode(record.code);
    if (!validCode) {
      return this.readUnusualCodeCourse(record, code, report);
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

  // Mã không đúng luật: dòng giữ chỗ tự chọn thì giữ nguyên (hợp lệ), còn lại đánh dấu lỗi để người dùng sửa.
  private readUnusualCodeCourse(record: UnknownRecord, code: string, report: Report): CurriculumCourse | null {
    const name = this.sanitizer.clean(record.name, MAX_NAME_LENGTH) || '';
    const isSlot = isElectivePlaceholder(code, name);
    const isCodeless = code === '';
    if (!isSlot && !isCodeless) {
      return this.readInvalidCodeCourse(record, code, report);
    }
    const credits = this.readCredits(record.credits);
    if (credits === null) {
      report.errors.push(`Tín chỉ của ô tự chọn "${name || code}" không hợp lệ (cần số từ 0 đến ${MAX_CREDITS}).`);
      return null;
    }
    return {
      code,
      name: name || code,
      credits,
      prerequisites: [],
      corequisites: [],
      category: this.readCategory(record.category, code, report),
      electiveGroup: this.sanitizer.clean(record.electiveGroup, MAX_ELECTIVE_GROUP_LENGTH),
      note: this.sanitizer.clean(record.note, MAX_NOTE_LENGTH),
      isElectiveSlot: isSlot,
      hasNoCode: isCodeless && !isSlot,
    };
  }

  // Mã sai/trống: không loại môn (mã là sự thật, chỗ lệch thì báo). Giữ lại kèm cờ để người dùng sửa.
  private readInvalidCodeCourse(record: UnknownRecord, code: string, report: Report): CurriculumCourse | null {
    const credits = this.readCredits(record.credits);
    if (credits === null) {
      report.errors.push(`Tín chỉ của môn "${code || '(chưa có mã)'}" không hợp lệ (cần số từ 0 đến ${MAX_CREDITS}).`);
      return null;
    }
    const name = this.sanitizer.clean(record.name, MAX_NAME_LENGTH) || code;
    return {
      code,
      name,
      credits,
      prerequisites: [],
      corequisites: [],
      category: this.readCategory(record.category, code, report),
      electiveGroup: this.sanitizer.clean(record.electiveGroup, MAX_ELECTIVE_GROUP_LENGTH),
      note: this.sanitizer.clean(record.note, MAX_NOTE_LENGTH),
      codeInvalid: true,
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
    const empty: TimetableData = { term: null, sessions: [], unplaced: [] };
    if (!record || !Array.isArray(record.sessions)) {
      report.errors.push('Thiếu phần timetable.');
      return empty;
    }
    const sessions: TimetableSession[] = [];
    const unplaced: UnplacedSession[] = [];
    const limited = record.sessions.slice(0, MAX_SESSIONS);
    for (const rawSession of limited) {
      const reading = this.readSession(rawSession, report);
      if (reading.placed) {
        sessions.push(reading.placed);
      }
      if (reading.unplaced) {
        unplaced.push(reading.unplaced);
      }
    }
    this.warnMissingSessionCodes(sessions, report);
    this.warnUnplaced(unplaced, report);
    this.checkOverlaps(sessions, report);
    const term = this.sanitizer.clean(record.term, MAX_SHORT_TEXT_LENGTH);
    return { term, sessions, unplaced };
  }

  // Khong bo buoi nao chi vi thieu thu/tiet: buoi khong xep duoc di vao khay "chua xep" kem ly do.
  private readSession(raw: unknown, report: Report): SessionReading {
    const record = this.asRecord(raw);
    if (!record) {
      report.errors.push('Có dòng thời khóa biểu không hợp lệ.');
      return { placed: null, unplaced: null };
    }
    const courseCode = this.readSessionCode(record.courseCode);
    const label = courseCode || '(chưa có mã)';
    const dayOfWeek = this.readDay(record, label, report);
    const startTime = this.sanitizer.clean(record.startTime, MAX_TIME_TEXT_LENGTH);
    const endTime = this.sanitizer.clean(record.endTime, MAX_TIME_TEXT_LENGTH);
    const span = this.readPeriodSpan(record, startTime, endTime);
    const common = {
      courseCode,
      courseName: this.sanitizer.clean(record.courseName, MAX_NAME_LENGTH) || courseCode,
      group: this.sanitizer.clean(record.group, MAX_SHORT_TEXT_LENGTH),
      credits: this.readCredits(record.credits),
      classId: this.sanitizer.clean(record.classId, MAX_SHORT_TEXT_LENGTH),
      room: this.sanitizer.clean(record.room, MAX_SHORT_TEXT_LENGTH),
      startDate: this.readDate(record.startDate, label, report),
      endDate: this.readDate(record.endDate, label, report),
    };
    if (dayOfWeek !== null && span !== null) {
      const slot = { dayOfWeek, startPeriod: span.startPeriod, periodCount: span.periodCount };
      if (isSlotInGrid(slot)) {
        return { placed: { ...common, ...slot }, unplaced: null };
      }
    }
    const reason = this.describeUnplaced(dayOfWeek, span, startTime, endTime);
    const unplaced: UnplacedSession = {
      ...common,
      dayOfWeek,
      startPeriod: span ? span.startPeriod : null,
      periodCount: span ? span.periodCount : null,
      startTime,
      endTime,
      reason,
    };
    return { placed: null, unplaced };
  }

  // Khong tin Gemini: doi chieu voi chu goc (dayText). "Thu 8" khong ton tai nen khong duoc thanh Chu nhat.
  private readDay(record: UnknownRecord, label: string, report: Report): number | null {
    const text = this.sanitizer.clean(record.dayText, MAX_TIME_TEXT_LENGTH * 2);
    const fromNumber = parseWeekday(record.dayOfWeek);
    if (!text) {
      if (fromNumber === 8) {
        report.warnings.push(`Buổi ${label} được xếp vào Chủ nhật nhưng không có chữ gốc để đối chiếu, hãy kiểm tra lại.`);
      }
      return fromNumber;
    }
    const fromText = parseWeekday(text);
    if (fromText !== null) {
      return fromText;
    }
    if (fromNumber === 8 || /8/.test(text)) {
      return null;
    }
    return fromNumber;
  }

  // Uu tien tiet ghi san; khong co thi quy gio dong ho ve tiet gan nhat.
  private readPeriodSpan(record: UnknownRecord, startTime: string | null, endTime: string | null): PeriodSpan | null {
    const startPeriod = this.readLooseInt(record.startPeriod);
    const periodCount = this.readLooseInt(record.periodCount);
    if (startPeriod !== null && periodCount !== null && startPeriod >= 1 && periodCount >= 1) {
      return { startPeriod, periodCount };
    }
    return clockRangeToPeriods(startTime, endTime);
  }

  private readLooseInt(value: unknown): number | null {
    if (typeof value === 'number' && Number.isInteger(value)) {
      return value;
    }
    if (typeof value === 'string' && /^\d{1,3}$/.test(value.trim())) {
      return Number(value.trim());
    }
    return null;
  }

  private describeUnplaced(day: number | null, span: PeriodSpan | null, startTime: string | null, endTime: string | null): string {
    if (day === null && span === null) {
      return 'Chưa rõ thứ và tiết.';
    }
    if (day === null) {
      return 'Chưa rõ thứ.';
    }
    if (span === null && (startTime || endTime)) {
      return 'Giờ học không khớp tiết nào trong khung tiết 1–12.';
    }
    if (span === null) {
      return 'Chưa rõ tiết.';
    }
    return 'Tiết nằm ngoài khung 1–12.';
  }

  private warnUnplaced(unplaced: UnplacedSession[], report: Report): void {
    if (unplaced.length === 0) {
      return;
    }
    report.warnings.push(`Có ${unplaced.length} buổi học chưa xếp được vào lưới (thiếu hoặc mơ hồ thứ/tiết), bạn sẽ sửa tay sau.`);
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
    return slotsClash(left, right);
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

  private asRecord(value: unknown): UnknownRecord | null {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      return null;
    }
    return value as UnknownRecord;
  }
}
