import 'server-only';
import {
  MAX_CURRICULUM_BODY_BYTES,
  MAX_CURRICULUM_TEXT_CHARS,
  MAX_JSON_BODY_BYTES,
  MAX_NAME_LENGTH,
  MAX_PASTE_BODY_BYTES,
  MAX_PASTE_CHARS,
  MAX_PROGRAM_HINT_CHARS,
  MAX_UPLOAD_BYTES,
  MULTIPART_OVERHEAD_BYTES,
} from '~/backend/config/extractConfig';
import {
  auth as authErrors,
  extract as extractErrors,
  request as requestErrors,
} from '~/backend/constants/errors';
import { AppError } from '~/backend/errors/AppError';
import type { BodyReader } from '~/backend/infra/http/BodyReader';
import type { CorsPolicy } from '~/backend/infra/http/CorsPolicy';
import type { HttpResponder } from '~/backend/infra/http/HttpResponder';
import type { RequestAuthenticator } from '~/backend/infra/http/RequestAuthenticator';
import type { FileSignatureDetector } from '~/backend/infra/FileSignatureDetector';
import { PasteTextNormalizer } from '~/backend/infra/PasteTextNormalizer';
import { TextSanitizer } from '~/backend/infra/TextSanitizer';
import type { ExtractionService, ProgramSelection } from '~/backend/services/ExtractionService';
import type { SessionSubject } from '~/shared/types/api';
import type { ExtractApiResult } from '~/shared/types/extraction';

const FILE_FIELD = 'file';

export class ExtractController {
  constructor(
    private readonly service: ExtractionService,
    private readonly authenticator: RequestAuthenticator,
    private readonly cors: CorsPolicy,
    private readonly responder: HttpResponder,
    private readonly bodies: BodyReader,
    private readonly detector: FileSignatureDetector,
    private readonly pasteNormalizer: PasteTextNormalizer = new PasteTextNormalizer(),
  ) {}

  private readonly sanitizer = new TextSanitizer();

  async handle(request: Request): Promise<Response> {
    const result = await this.route(request);
    return this.responder.send(request, result);
  }

  handleOptions(request: Request): Response {
    return this.cors.preflight(request);
  }

  private async route(request: Request): Promise<ExtractApiResult> {
    const method = request.method;
    if (method === 'POST' && !this.cors.isOriginAccepted(request)) {
      throw new AppError(requestErrors.FORBIDDEN_ORIGIN);
    }
    const subject = await this.authenticator.authenticate(request);
    if (!subject) {
      throw new AppError(authErrors.UNAUTHORIZED);
    }
    const query = new URL(request.url).searchParams;
    const action = query.get('action') || '';
    if (method === 'GET') {
      return this.routeGet(subject, action, query);
    }
    if (method === 'POST') {
      return this.routePost(request, subject, action);
    }
    throw new AppError(requestErrors.METHOD_NOT_ALLOWED);
  }

  private async routeGet(subject: SessionSubject, action: string, query: URLSearchParams): Promise<ExtractApiResult> {
    if (action === 'list') {
      return this.service.list(subject);
    }
    if (action === 'quota') {
      return this.service.quotaStatus(subject);
    }
    if (action === 'get') {
      const id = query.get('id') || '';
      return this.service.get(subject, id);
    }
    throw new AppError(requestErrors.ACTION_NOT_ALLOWED);
  }

  private async routePost(request: Request, subject: SessionSubject, action: string): Promise<ExtractApiResult> {
    if (action === '') {
      return this.handleUpload(request, subject);
    }
    if (action === 'timetable_save') {
      return this.handleTimetableSave(request, subject);
    }
    if (action === 'confirm') {
      return this.handleConfirm(request, subject);
    }
    if (action === 'delete') {
      return this.handleDelete(request, subject);
    }
    throw new AppError(requestErrors.ACTION_NOT_ALLOWED);
  }

  private async handleUpload(request: Request, subject: SessionSubject): Promise<ExtractApiResult> {
    const contentType = request.headers.get('content-type') || '';
    if (contentType.toLowerCase().startsWith('application/json')) {
      return this.handlePaste(request, subject);
    }
    if (!contentType.toLowerCase().startsWith('multipart/form-data')) {
      throw new AppError(requestErrors.BAD_BODY);
    }
    const raw = await this.bodies.readLimited(request, MAX_UPLOAD_BYTES + MULTIPART_OVERHEAD_BYTES);
    if (!raw) {
      throw new AppError(extractErrors.TOO_BIG);
    }
    const file = await this.readFile(raw, contentType);
    if (!file) {
      throw new AppError(requestErrors.BAD_BODY);
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new AppError(extractErrors.TOO_BIG);
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    const mimeType = this.detector.detect(bytes);
    if (!mimeType) {
      throw new AppError(extractErrors.BAD_TYPE);
    }
    const target = new URL(request.url).searchParams.get('target');
    const forTimetable = target === 'timetable';
    return this.service.extract(subject, bytes, mimeType, forTimetable);
  }

  // Chữ lấy sẵn từ PDF handbook (target=curriculum): dài hơn ô dán thời khóa biểu, kèm gợi ý ngành của người dùng.
  private async handleCurriculumText(request: Request, subject: SessionSubject): Promise<ExtractApiResult> {
    const body = await this.bodies.readJsonStrict(request, MAX_CURRICULUM_BODY_BYTES);
    const rawText = typeof body.text === 'string' ? body.text : '';
    if (rawText.length > MAX_CURRICULUM_TEXT_CHARS) {
      throw new AppError(extractErrors.CURRICULUM_TEXT_TOO_LONG);
    }
    const text = this.pasteNormalizer.normalize(rawText);
    if (text.length === 0) {
      throw new AppError(extractErrors.TEXT_EMPTY);
    }
    const cleanedHint = this.sanitizer.clean(body.programHint, MAX_PROGRAM_HINT_CHARS);
    const programHint = cleanedHint ?? '';
    const selection = this.readProgramSelection(body);
    return this.service.extractCurriculumText(subject, text, programHint, selection);
  }

  // Doc lai theo chuong trinh da chon: can ca id ban tam va ten chuong trinh.
  private readProgramSelection(body: Record<string, unknown>): ProgramSelection | null {
    const extractionId = typeof body.extractionId === 'string' ? body.extractionId : '';
    const program = this.sanitizer.clean(body.program, MAX_NAME_LENGTH);
    if (extractionId === '' && program === null) {
      return null;
    }
    if (extractionId === '' || program === null) {
      throw new AppError(extractErrors.PROGRAM_CHOICE_INVALID);
    }
    return { extractionId, program };
  }

  private async handlePaste(request: Request, subject: SessionSubject): Promise<ExtractApiResult> {
    const target = new URL(request.url).searchParams.get('target');
    if (target === 'curriculum') {
      return this.handleCurriculumText(request, subject);
    }
    const body = await this.bodies.readJsonStrict(request, MAX_PASTE_BODY_BYTES);
    const rawText = typeof body.text === 'string' ? body.text : '';
    if (rawText.length > MAX_PASTE_CHARS) {
      throw new AppError(extractErrors.TEXT_TOO_LONG);
    }
    const text = this.pasteNormalizer.normalize(rawText);
    if (text.length === 0) {
      throw new AppError(extractErrors.TEXT_EMPTY);
    }
    return this.service.extractText(subject, text);
  }

  private async readFile(raw: Uint8Array, contentType: string): Promise<File | null> {
    try {
      const rebuilt = new Response(raw as BodyInit, { headers: { 'content-type': contentType } });
      const form = await rebuilt.formData();
      const entry = form.get(FILE_FIELD);
      if (!(entry instanceof File)) {
        return null;
      }
      return entry;
    } catch {
      return null;
    }
  }

  private async handleConfirm(request: Request, subject: SessionSubject): Promise<ExtractApiResult> {
    const body = await this.bodies.readJsonStrict(request, MAX_JSON_BODY_BYTES);
    const id = typeof body.extractionId === 'string' ? body.extractionId : '';
    return this.service.confirm(subject, id, body.data);
  }

  private async handleTimetableSave(request: Request, subject: SessionSubject): Promise<ExtractApiResult> {
    const body = await this.bodies.readJsonStrict(request, MAX_JSON_BODY_BYTES);
    return this.service.saveTimetable(subject, body.term, body.sessions);
  }

  private async handleDelete(request: Request, subject: SessionSubject): Promise<ExtractApiResult> {
    const body = await this.bodies.readJsonStrict(request, MAX_JSON_BODY_BYTES);
    const id = typeof body.id === 'string' ? body.id : '';
    return this.service.remove(subject, id);
  }

}
