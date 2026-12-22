import 'server-only';
import crypto from 'crypto';
import {
  COURSE_CODE_PATTERN,
  EXTRACTION_ID_BYTES,
  EXTRACTION_ID_PATTERN,
  EXTRACT_LIMIT_PER_WINDOW,
  EXTRACT_WINDOW_SECONDS,
  MAX_FREE_REREADS,
  MAX_SESSIONS,
  PENDING_TTL_SECONDS,
} from '~/backend/config/extractConfig';
import { extract as extractErrors } from '~/backend/constants/errors';
import { AppError } from '~/backend/errors/AppError';
import { SourceDayChecker } from '~/backend/infra/SourceDayChecker';
import { WarningGrouper } from '~/backend/infra/WarningGrouper';
import { GEMINI_REASON_MAX_TOKENS, GeminiError, type DocumentExtractor } from '~/backend/infra/GeminiExtractor';
import type { AllowedMimeType } from '~/backend/infra/FileSignatureDetector';
import type { ExtractionQuotaRepository } from '~/backend/repositories/ExtractionQuotaRepository';
import type { ExtractionRepository } from '~/backend/repositories/ExtractionRepository';
import type { SessionSubject } from '~/shared/types/api';
import type {
  ExtractApiBody,
  ExtractApiResult,
  ExtractionData,
  ExtractionKind,
  ExtractionPublicRecord,
  ExtractionRecord,
  ExtractionSummary,
  ExtractQuota,
  ProgramChoiceMeta,
  TimetableSession,
} from '~/shared/types/extraction';
import { getLastPeriod, isSlotInGrid, isTimetableGridFull, slotsClash } from '~/shared/utils/timetableRules';
import type { ExtractionValidator } from './ExtractionValidator';

export interface ProgramSelection {
  extractionId: string;
  program: string;
}

// Ngữ cảnh đọc sơ đồ từ chữ: hash văn bản, id bản pending dùng lại (đọc lại), số lần đọc lại đã dùng.
interface CurriculumTextContext {
  textHash: string;
  reuseId: string | null;
  retriesUsed: number;
  // true khi người dùng đã chọn chương trình (đọc lại): không hỏi chọn nữa.
  isSelected: boolean;
}

export class ExtractionService {
  private readonly grouper = new WarningGrouper();

  constructor(
    private readonly extractor: DocumentExtractor,
    private readonly validator: ExtractionValidator,
    private readonly records: ExtractionRepository,
    private readonly quota: ExtractionQuotaRepository,
    private readonly unlimitedQuota: boolean,
  ) {}

  // Ban pending het han sau 1 gio; ownerId chi lay tu token.
  // forTimetable: trang thoi khoa bieu goi len; luoi da kin thi tu choi TRUOC khi tru luot.
  async extract(subject: SessionSubject, bytes: Uint8Array, mimeType: AllowedMimeType, forTimetable: boolean): Promise<ExtractApiResult> {
    if (forTimetable) {
      await this.assertTimetableHasRoom(subject);
    }
    await this.consumeQuota(subject);
    return this.readAndFinish(subject, () => this.extractor.extract(bytes, mimeType), null);
  }

  // Duong van ban dan: dung chung han muc, nhung ket qua bat buoc la thoi khoa bieu.
  async extractText(subject: SessionSubject, text: string): Promise<ExtractApiResult> {
    await this.assertTimetableHasRoom(subject);
    await this.consumeQuota(subject);
    return this.readAndFinish(subject, () => this.extractor.extractText(text), 'timetable', text);
  }

  // Chu lay tu lop chu cua PDF handbook: dung chung han muc, ket qua bat buoc la so do (curriculum).
  // selection co gia tri: doc lai dung chuong trinh nguoi dung chon, MIEN PHI (khong tru luot, toi da MAX_FREE_REREADS lan).
  async extractCurriculumText(subject: SessionSubject, text: string, programHint: string, selection: ProgramSelection | null): Promise<ExtractApiResult> {
    const textHash = this.hashText(text);
    if (selection) {
      return this.rereadProgram(subject, text, programHint, selection, textHash);
    }
    await this.consumeQuota(subject);
    const context: CurriculumTextContext = { textHash, reuseId: null, retriesUsed: 0, isSelected: false };
    const call = () => this.extractor.extractCurriculumText(text, programHint, null);
    return this.readAndFinish(subject, call, 'curriculum', null, context);
  }

  private hashText(text: string): string {
    return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
  }

  // Doc lai khong tru luot: kiem ban pending cua chinh chu, cung van ban (hash), ten nam trong danh sach da thay.
  private async rereadProgram(subject: SessionSubject, text: string, programHint: string, selection: ProgramSelection, textHash: string): Promise<ExtractApiResult> {
    const record = await this.findOwn(subject, selection.extractionId);
    const choice = record && record.status === 'pending' ? record.data.choice : undefined;
    if (!record || !choice) {
      throw new AppError(extractErrors.PROGRAM_CHOICE_INVALID);
    }
    const isSameText = choice.textHash === textHash;
    const isKnownProgram = choice.programs.includes(selection.program);
    if (!isSameText || !isKnownProgram) {
      throw new AppError(extractErrors.PROGRAM_CHOICE_INVALID);
    }
    if (choice.retriesUsed >= MAX_FREE_REREADS) {
      throw new AppError(extractErrors.PROGRAM_REREAD_LIMIT);
    }
    const retriesUsed = choice.retriesUsed + 1;
    const bumped: ExtractionRecord = { ...record, data: { ...record.data, choice: { ...choice, retriesUsed } } };
    await this.records.save(bumped, PENDING_TTL_SECONDS);
    const raw = await this.callGemini(() => this.extractor.extractCurriculumText(text, programHint, selection.program));
    const context: CurriculumTextContext = { textHash, reuseId: record.id, retriesUsed, isSelected: true };
    return this.finishExtraction(subject, raw, 'curriculum', context);
  }

  private async findSavedTimetable(subject: SessionSubject): Promise<ExtractionRecord | null> {
    const records = await this.records.listByOwner(subject.studentId);
    const found = records.find((record) => record.status === 'confirmed' && record.kind === 'timetable');
    return found ?? null;
  }

  private async assertTimetableHasRoom(subject: SessionSubject): Promise<void> {
    const saved = await this.findSavedTimetable(subject);
    if (!saved) {
      return;
    }
    const sessions = saved.data.timetable?.sessions ?? [];
    if (isTimetableGridFull(sessions)) {
      throw new AppError(extractErrors.TIMETABLE_FULL);
    }
  }

  async quotaStatus(subject: SessionSubject): Promise<ExtractApiResult> {
    if (this.unlimitedQuota) {
      const unlimited: ExtractQuota = { limit: EXTRACT_LIMIT_PER_WINDOW, used: 0, remaining: EXTRACT_LIMIT_PER_WINDOW, resetsAt: null, unlimited: true };
      return { status: 200, body: { ok: true, quota: unlimited } };
    }
    const usage = await this.quota.usage(subject.studentId);
    const remaining = Math.max(EXTRACT_LIMIT_PER_WINDOW - usage.used, 0);
    const limited: ExtractQuota = { limit: EXTRACT_LIMIT_PER_WINDOW, used: usage.used, remaining, resetsAt: usage.resetsAt, unlimited: false };
    return { status: 200, body: { ok: true, quota: limited } };
  }

  private async consumeQuota(subject: SessionSubject): Promise<void> {
    await this.records.purgeExpiredPending(subject.studentId);
    if (this.unlimitedQuota) {
      return;
    }
    const allowed = await this.quota.tryConsume(subject.studentId, EXTRACT_LIMIT_PER_WINDOW, EXTRACT_WINDOW_SECONDS);
    if (allowed) {
      return;
    }
    const usage = await this.quota.usage(subject.studentId);
    throw new AppError(extractErrors.quotaExceeded(this.formatResetDate(usage.resetsAt)));
  }

  // Loi phia nha cung cap (Gemini loi, JSON hong) thi hoan luot; loi cua nguoi dung thi giu nguyen.
  private async readAndFinish(
    subject: SessionSubject,
    call: () => Promise<unknown>,
    requiredKind: ExtractionKind | null,
    sourceText: string | null = null,
    context: CurriculumTextContext | null = null,
  ): Promise<ExtractApiResult> {
    let raw: unknown | null = null;
    try {
      raw = await this.callGemini(call);
      if (raw !== null && sourceText !== null) {
        new SourceDayChecker(sourceText).correct(raw);
      }
      return await this.finishExtraction(subject, raw, requiredKind, context);
    } catch (err) {
      if (this.isProviderFailure(err)) {
        await this.refundQuota(subject);
      }
      throw err;
    }
  }

  private isProviderFailure(err: unknown): boolean {
    if (err instanceof AppError) {
      const providerCodes = [extractErrors.READ_FAILED.code, extractErrors.BAD_RESULT.code, extractErrors.DOCUMENT_TOO_LONG.code];
      return providerCodes.includes(err.code);
    }
    return true;
  }

  private async refundQuota(subject: SessionSubject): Promise<void> {
    if (this.unlimitedQuota) {
      return;
    }
    try {
      await this.quota.refund(subject.studentId);
    } catch (refundError) {
      console.error('[SEE-IU] Hoan luot that bai:', refundError);
    }
  }

  // dd/MM/yyyy theo gio Viet Nam.
  private formatResetDate(resetsAt: string | null): string {
    const target = resetsAt ? new Date(resetsAt) : new Date();
    return target.toLocaleDateString('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  private async finishExtraction(
    subject: SessionSubject,
    raw: unknown | null,
    requiredKind: ExtractionKind | null,
    context: CurriculumTextContext | null = null,
  ): Promise<ExtractApiResult> {
    if (raw === null) {
      throw new AppError(extractErrors.READ_FAILED);
    }
    const outcome = this.validator.validate(raw);
    if (!outcome.data) {
      throw new AppError(extractErrors.BAD_RESULT);
    }
    const data = outcome.data;
    this.assertRequiredKind(requiredKind, data.kind);
    data.warnings = this.grouper.group([...data.warnings, ...outcome.errors]).slice(0, 100);
    if (data.kind === 'unknown') {
      return { status: 200, body: { ok: true, extractionId: null, data, warnings: data.warnings } };
    }
    // Thoi khoa bieu tra thang ve trinh duyet (ban nhap o cache), chi ghi DB khi nguoi dung bam Luu lich.
    if (data.kind === 'timetable') {
      return { status: 200, body: { ok: true, extractionId: null, data, warnings: data.warnings } };
    }
    if (context?.isSelected) {
      data.warnings = data.warnings.filter((warning) => !warning.startsWith('Tài liệu có'));
    }
    const choice = this.buildChoice(data, context);
    if (choice) {
      data.warnings = [];
      data.choice = choice;
    }
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + PENDING_TTL_SECONDS * 1000).toISOString();
    const record: ExtractionRecord = {
      id: context?.reuseId ?? this.newId(),
      ownerId: subject.studentId,
      kind: data.kind,
      data,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
      expiresAt,
    };
    await this.records.save(record, PENDING_TTL_SECONDS);
    const shownData = this.withoutChoice(data);
    const body: ExtractApiBody = { ok: true, extractionId: record.id, data: shownData, warnings: shownData.warnings };
    if (choice) {
      body.programChoice = { programs: choice.programs };
    }
    return { status: 200, body };
  }

  // Tài liệu nhiều chương trình mà không đọc được chương trình nào: lưu tạm để người dùng chọn rồi đọc lại miễn phí.
  private buildChoice(data: ExtractionData, context: CurriculumTextContext | null): ProgramChoiceMeta | null {
    if (!context || data.kind !== 'curriculum' || !data.curriculum) {
      return null;
    }
    const programs = data.curriculum.programsFound ?? [];
    const hasCourses = data.curriculum.semesters.length > 0;
    const isMatched = data.curriculum.matchesHint === true || context.isSelected;
    if (programs.length < 2 || (hasCourses && isMatched)) {
      return null;
    }
    data.curriculum.semesters = [];
    data.curriculum.program = null;
    return { textHash: context.textHash, programs, retriesUsed: context.retriesUsed };
  }

  private withoutChoice(data: ExtractionData): ExtractionData {
    const copy: ExtractionData = { ...data };
    delete copy.choice;
    return copy;
  }

  private assertRequiredKind(requiredKind: ExtractionKind | null, actualKind: ExtractionKind): void {
    if (requiredKind === null || requiredKind === actualKind) {
      return;
    }
    if (requiredKind === 'timetable') {
      throw new AppError(extractErrors.NOT_TIMETABLE);
    }
    if (actualKind === 'unknown') {
      return;
    }
    throw new AppError(extractErrors.NOT_CURRICULUM);
  }

  async confirm(subject: SessionSubject, id: string, rawData: unknown): Promise<ExtractApiResult> {
    const record = await this.findOwn(subject, id);
    if (!record) {
      throw new AppError(extractErrors.NOT_FOUND);
    }
    if (record.status !== 'pending') {
      throw new AppError(extractErrors.ALREADY_CONFIRMED);
    }
    const outcome = this.validator.validate(rawData);
    if (!outcome.data) {
      throw new AppError(extractErrors.INVALID_DATA);
    }
    if (outcome.errors.length > 0) {
      const firstErrors = outcome.errors.slice(0, 5).join(' ');
      throw new AppError(extractErrors.invalidDataDetail(firstErrors));
    }
    if (outcome.data.kind !== record.kind) {
      throw new AppError(extractErrors.KIND_MISMATCH);
    }
    this.assertConfirmable(outcome.data);
    const confirmed: ExtractionRecord = {
      ...record,
      data: outcome.data,
      status: 'confirmed',
      updatedAt: new Date().toISOString(),
      expiresAt: null,
    };
    const saved = await this.records.confirm(confirmed);
    if (!saved) {
      throw new AppError(extractErrors.ALREADY_CONFIRMED);
    }
    return { status: 200, body: { ok: true, record: this.toPublic(saved), warnings: saved.data.warnings } };
  }

  // Buoc xac nhan kiem nghiem: phai co du lieu va moi buoi hoc phai co ma mon hop le.
  private assertConfirmable(data: ExtractionData): void {
    if (data.kind === 'timetable') {
      this.assertTimetableConfirmable(data);
      return;
    }
    if (data.kind === 'curriculum') {
      this.assertCurriculumConfirmable(data);
    }
  }

  private assertTimetableConfirmable(data: ExtractionData): void {
    const sessions = data.timetable?.sessions ?? [];
    if (sessions.length === 0) {
      throw new AppError(extractErrors.EMPTY_TIMETABLE);
    }
    const missing = sessions.filter((session) => !COURSE_CODE_PATTERN.test(session.courseCode)).length;
    if (missing > 0) {
      throw new AppError(extractErrors.sessionCodeMissing(missing));
    }
    this.assertTimetableFinal(sessions);
  }

  // Bản lưu cuối: mọi buổi nằm trong lưới (T2–CN, tiết 1–12) và không đè giờ nhau.
  private assertTimetableFinal(sessions: TimetableSession[]): void {
    const outOfGrid = sessions.filter((session) => !isSlotInGrid(session)).length;
    if (outOfGrid > 0) {
      throw new AppError(extractErrors.sessionOutOfGrid(outOfGrid));
    }
    for (let first = 0; first < sessions.length; first += 1) {
      for (let second = first + 1; second < sessions.length; second += 1) {
        this.assertNoClash(sessions[first], sessions[second]);
      }
    }
  }

  private assertNoClash(left: TimetableSession, right: TimetableSession): void {
    if (!slotsClash(left, right)) {
      return;
    }
    const text = `${left.courseCode} và ${right.courseCode} (thứ ${left.dayOfWeek}, tiết ${left.startPeriod}–${getLastPeriod(left)})`;
    throw new AppError(extractErrors.sessionsClash(text));
  }

  // Lưu bản nháp thời khóa biểu từ trình duyệt: kiểm lại toàn bộ rồi ghi đè bản đã xác nhận của chính chủ.
  async saveTimetable(subject: SessionSubject, rawTerm: unknown, rawSessions: unknown): Promise<ExtractApiResult> {
    if (!Array.isArray(rawSessions) || rawSessions.length > MAX_SESSIONS) {
      throw new AppError(extractErrors.INVALID_DATA);
    }
    if (rawSessions.length === 0) {
      await this.removeSavedTimetable(subject);
      return { status: 200, body: { ok: true } };
    }
    const candidate = { kind: 'timetable', confidence: 1, warnings: [], timetable: { term: rawTerm, sessions: rawSessions } };
    const outcome = this.validator.validate(candidate);
    if (!outcome.data || outcome.errors.length > 0) {
      throw new AppError(extractErrors.INVALID_DATA);
    }
    const unplacedCount = outcome.data.timetable?.unplaced?.length ?? 0;
    if (unplacedCount > 0) {
      throw new AppError(extractErrors.sessionOutOfGrid(unplacedCount));
    }
    this.assertTimetableConfirmable(outcome.data);
    const clean: ExtractionData = {
      kind: 'timetable',
      confidence: 1,
      warnings: [],
      timetable: { term: outcome.data.timetable?.term ?? null, sessions: outcome.data.timetable?.sessions ?? [] },
    };
    const now = new Date().toISOString();
    const record: ExtractionRecord = {
      id: this.newId(),
      ownerId: subject.studentId,
      kind: 'timetable',
      data: clean,
      status: 'confirmed',
      createdAt: now,
      updatedAt: now,
      expiresAt: null,
    };
    const saved = await this.records.saveConfirmedTimetable(record);
    return { status: 200, body: { ok: true, record: this.toPublic(saved) } };
  }

  private async removeSavedTimetable(subject: SessionSubject): Promise<void> {
    const saved = await this.findSavedTimetable(subject);
    if (!saved) {
      return;
    }
    await this.records.remove(subject.studentId, saved.id);
  }

  private assertCurriculumConfirmable(data: ExtractionData): void {
    const semesters = data.curriculum?.semesters ?? [];
    const courseCount = semesters.reduce((total, semester) => total + semester.courses.length, 0);
    if (courseCount === 0) {
      throw new AppError(extractErrors.EMPTY_CURRICULUM);
    }
    const allCourses = semesters.flatMap((semester) => semester.courses);
    const invalidCount = allCourses.filter((course) => course.codeInvalid).length;
    if (invalidCount > 0) {
      throw new AppError(extractErrors.curriculumCodeInvalid(invalidCount));
    }
  }

  async list(subject: SessionSubject): Promise<ExtractApiResult> {
    const records = await this.records.listByOwner(subject.studentId);
    const items = records.map((record) => this.toSummary(record));
    items.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
    return { status: 200, body: { ok: true, items } };
  }

  async get(subject: SessionSubject, id: string): Promise<ExtractApiResult> {
    const record = await this.findOwn(subject, id);
    if (!record) {
      throw new AppError(extractErrors.NOT_FOUND);
    }
    return { status: 200, body: { ok: true, record: this.toPublic(record) } };
  }

  async remove(subject: SessionSubject, id: string): Promise<ExtractApiResult> {
    const record = await this.findOwn(subject, id);
    if (!record) {
      throw new AppError(extractErrors.NOT_FOUND);
    }
    await this.records.remove(subject.studentId, id);
    return { status: 200, body: { ok: true } };
  }

  // Tra null neu id sai dang, khong co, hoac cua nguoi khac (repo chi tim trong khoa cua chinh chu).
  private async findOwn(subject: SessionSubject, id: string): Promise<ExtractionRecord | null> {
    if (!EXTRACTION_ID_PATTERN.test(id)) {
      return null;
    }
    const record = await this.records.find(subject.studentId, id);
    return record;
  }

  private async callGemini(call: () => Promise<unknown>): Promise<unknown | null> {
    try {
      const raw = await call();
      return raw;
    } catch (err) {
      if (err instanceof GeminiError) {
        console.error('[SEE-IU] Gemini loi:', err.reason);
        this.assertNotTruncated(err);
        return null;
      }
      throw err;
    }
  }

  // Gemini bi cat vi het dung luong dau ra: bao tai lieu qua dai, khong tra ket qua nua voi.
  private assertNotTruncated(err: GeminiError): void {
    if (err.reason === GEMINI_REASON_MAX_TOKENS) {
      throw new AppError(extractErrors.DOCUMENT_TOO_LONG);
    }
  }

  private newId(): string {
    const bytes = crypto.randomBytes(EXTRACTION_ID_BYTES);
    return bytes.toString('base64url');
  }

  private toPublic(record: ExtractionRecord): ExtractionPublicRecord {
    return {
      id: record.id,
      kind: record.kind,
      data: this.withoutChoice(record.data),
      status: record.status,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      expiresAt: record.expiresAt,
    };
  }

  private toSummary(record: ExtractionRecord): ExtractionSummary {
    return {
      id: record.id,
      kind: record.kind,
      status: record.status,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
