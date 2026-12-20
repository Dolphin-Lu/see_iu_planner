import 'server-only';
import crypto from 'crypto';
import {
  COURSE_CODE_PATTERN,
  EXTRACTION_ID_BYTES,
  EXTRACTION_ID_PATTERN,
  EXTRACT_LIMIT_PER_WINDOW,
  EXTRACT_WINDOW_SECONDS,
  PENDING_TTL_SECONDS,
} from '~/backend/config/extractConfig';
import { extract as extractErrors } from '~/backend/constants/errors';
import { AppError } from '~/backend/errors/AppError';
import { WarningGrouper } from '~/backend/infra/WarningGrouper';
import { GeminiError, type DocumentExtractor } from '~/backend/infra/GeminiExtractor';
import type { AllowedMimeType } from '~/backend/infra/FileSignatureDetector';
import type { ExtractionQuotaRepository } from '~/backend/repositories/ExtractionQuotaRepository';
import type { ExtractionRepository } from '~/backend/repositories/ExtractionRepository';
import type { SessionSubject } from '~/shared/types/api';
import type {
  ExtractApiResult,
  ExtractionData,
  ExtractionPublicRecord,
  ExtractionRecord,
  ExtractionSummary,
  ExtractQuota,
} from '~/shared/types/extraction';
import type { ExtractionValidator } from './ExtractionValidator';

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
  async extract(subject: SessionSubject, bytes: Uint8Array, mimeType: AllowedMimeType): Promise<ExtractApiResult> {
    await this.consumeQuota(subject);
    return this.readAndFinish(subject, () => this.extractor.extract(bytes, mimeType), false);
  }

  // Duong van ban dan: dung chung han muc, nhung ket qua bat buoc la thoi khoa bieu.
  async extractText(subject: SessionSubject, text: string): Promise<ExtractApiResult> {
    await this.consumeQuota(subject);
    return this.readAndFinish(subject, () => this.extractor.extractText(text), true);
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
    timetableOnly: boolean,
  ): Promise<ExtractApiResult> {
    let raw: unknown | null = null;
    try {
      raw = await this.callGemini(call);
      return await this.finishExtraction(subject, raw, timetableOnly);
    } catch (err) {
      if (this.isProviderFailure(err)) {
        await this.refundQuota(subject);
      }
      throw err;
    }
  }

  private isProviderFailure(err: unknown): boolean {
    if (err instanceof AppError) {
      return err.code === extractErrors.READ_FAILED.code || err.code === extractErrors.BAD_RESULT.code;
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

  private async finishExtraction(subject: SessionSubject, raw: unknown | null, timetableOnly: boolean): Promise<ExtractApiResult> {
    if (raw === null) {
      throw new AppError(extractErrors.READ_FAILED);
    }
    const outcome = this.validator.validate(raw);
    if (!outcome.data) {
      throw new AppError(extractErrors.BAD_RESULT);
    }
    const data = outcome.data;
    if (timetableOnly && data.kind !== 'timetable') {
      throw new AppError(extractErrors.NOT_TIMETABLE);
    }
    data.warnings = this.grouper.group([...data.warnings, ...outcome.errors]).slice(0, 100);
    if (data.kind === 'unknown') {
      return { status: 200, body: { ok: true, extractionId: null, data, warnings: data.warnings } };
    }
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + PENDING_TTL_SECONDS * 1000).toISOString();
    const record: ExtractionRecord = {
      id: this.newId(),
      ownerId: subject.studentId,
      kind: data.kind,
      data,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
      expiresAt,
    };
    await this.records.save(record, PENDING_TTL_SECONDS);
    return { status: 200, body: { ok: true, extractionId: record.id, data, warnings: data.warnings } };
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
  }

  private assertCurriculumConfirmable(data: ExtractionData): void {
    const semesters = data.curriculum?.semesters ?? [];
    const courseCount = semesters.reduce((total, semester) => total + semester.courses.length, 0);
    if (courseCount === 0) {
      throw new AppError(extractErrors.EMPTY_CURRICULUM);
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
        return null;
      }
      throw err;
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
      data: record.data,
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
