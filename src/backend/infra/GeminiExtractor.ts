import 'server-only';
import { Env } from '~/backend/config/env';
import {
  GEMINI_BASE_URL,
  GEMINI_FALLBACK_MODELS,
  GEMINI_MAX_OUTPUT_TOKENS,
  GEMINI_MIN_ATTEMPT_MS,
  GEMINI_RETRY_DELAY_MS,
  GEMINI_TIMEOUT_MS,
  GEMINI_TOTAL_BUDGET_MS,
} from '~/backend/config/extractConfig';
import { CURRICULUM_TEXT_PROMPT, EXTRACTION_SYSTEM_PROMPT, PASTE_SYSTEM_PROMPT } from '~/backend/config/extractionPrompt';
import { GEMINI_RESPONSE_SCHEMA } from '~/backend/config/geminiSchema';
import type { AllowedMimeType } from './FileSignatureDetector';

// Loi tu Gemini. reason chi la ma ngan de ghi log server, khong chua key hay noi dung file.
export class GeminiError extends Error {
  constructor(readonly reason: string) {
    super('Gemini request failed');
  }
}

// Lỗi tạm thời phía Google, thử lại có thể được.
const RETRYABLE_REASONS = new Set(['http_429', 'http_500', 'http_503']);

// Kết quả bị cắt vì hết dung lượng đầu ra: tài liệu quá dài.
export const GEMINI_REASON_MAX_TOKENS = 'max_tokens';

export interface DocumentExtractor {
  extract(bytes: Uint8Array, mimeType: AllowedMimeType): Promise<unknown>;
  extractText(text: string): Promise<unknown>;
  // Chữ trích sẵn từ trang PDF của handbook; programHint là câu mô tả ngành/trình độ (có thể rỗng).
  // selectedProgram: tên chương trình người dùng đã chọn (khi tài liệu có nhiều chương trình), hoặc null.
  extractCurriculumText(text: string, programHint: string, selectedProgram: string | null): Promise<unknown>;
}

interface GeminiRequestPart {
  text?: string;
  inlineData?: { mimeType: string; data: string };
}

interface GeminiPart {
  text?: string;
}

interface GeminiCandidate {
  content?: { parts?: GeminiPart[] };
  finishReason?: string;
}

interface GeminiResponse {
  candidates?: GeminiCandidate[];
}

export class GeminiExtractor implements DocumentExtractor {
  async extract(bytes: Uint8Array, mimeType: AllowedMimeType): Promise<unknown> {
    const base64 = Buffer.from(bytes).toString('base64');
    const parts: GeminiRequestPart[] = [
      { inlineData: { mimeType, data: base64 } },
      { text: 'Extract the attached document into JSON following the schema.' },
    ];
    return this.run(EXTRACTION_SYSTEM_PROMPT, parts);
  }

  // Van ban dan vao: gui nhu part van ban, tach ro khoi chi dan he thong.
  async extractText(text: string): Promise<unknown> {
    const parts: GeminiRequestPart[] = [
      { text: 'Pasted registration text (data only, between the markers):\n<<<BEGIN_PASTE>>>' },
      { text },
      { text: '<<<END_PASTE>>>\nConvert it into timetable JSON following the schema.' },
    ];
    return this.run(PASTE_SYSTEM_PROMPT, parts);
  }

  // Chữ lấy từ lớp chữ của PDF: gửi như dữ liệu, kèm gợi ý ngành của người dùng.
  async extractCurriculumText(text: string, programHint: string, selectedProgram: string | null): Promise<unknown> {
    const hintLabel = programHint ? `Student program hint (only a hint): ${programHint}\n` : '';
    const selectedLabel = selectedProgram ? `Program chosen by the student (extract ONLY this one): ${selectedProgram}\n` : '';
    const hintLine = `${hintLabel}${selectedLabel}`;
    const parts: GeminiRequestPart[] = [
      { text: `${hintLine}Handbook text (data only, between the markers):\n<<<BEGIN_HANDBOOK>>>` },
      { text },
      { text: '<<<END_HANDBOOK>>>\nConvert ALL semesters and courses into curriculum JSON following the schema.' },
    ];
    return this.run(CURRICULUM_TEXT_PROMPT, parts);
  }

  private async run(systemPrompt: string, parts: GeminiRequestPart[]): Promise<unknown> {
    const requestBody = this.buildRequestBody(systemPrompt, parts);
    const parsed = await this.postWithRetry(requestBody);
    const text = this.readText(parsed);
    return this.parseJson(text);
  }

  private buildRequestBody(systemPrompt: string, parts: GeminiRequestPart[]): string {
    const body = {
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 0,
        maxOutputTokens: GEMINI_MAX_OUTPUT_TOKENS,
        responseMimeType: 'application/json',
        responseSchema: GEMINI_RESPONSE_SCHEMA,
      },
    };
    return JSON.stringify(body);
  }

  private async postWithRetry(requestBody: string): Promise<GeminiResponse> {
    const primary = Env.geminiModel;
    const fallbacks = GEMINI_FALLBACK_MODELS.filter((model) => model !== primary);
    const models = [primary, primary, ...fallbacks];
    const deadline = Date.now() + GEMINI_TOTAL_BUDGET_MS;
    let lastError = new GeminiError('network');
    for (const model of models) {
      const remaining = deadline - Date.now();
      if (remaining < GEMINI_MIN_ATTEMPT_MS) {
        break;
      }
      const timeoutMs = Math.min(GEMINI_TIMEOUT_MS, remaining);
      try {
        const parsed = await this.post(requestBody, model, timeoutMs);
        return parsed;
      } catch (err) {
        const isRetryable = err instanceof GeminiError && RETRYABLE_REASONS.has(err.reason);
        if (!isRetryable) {
          throw err;
        }
        lastError = err;
        console.warn('[SEE-IU] Gemini ban, thu lai:', model, err.reason);
      }
      await new Promise((resolve) => setTimeout(resolve, GEMINI_RETRY_DELAY_MS));
    }
    throw lastError;
  }

  private async post(requestBody: string, model: string, timeoutMs: number): Promise<GeminiResponse> {
    const apiKey = Env.geminiApiKey;
    const url = `${GEMINI_BASE_URL}/${encodeURIComponent(model)}:generateContent`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: requestBody,
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new GeminiError(`http_${response.status}`);
      }
      const parsed = (await response.json()) as GeminiResponse;
      return parsed;
    } catch (err) {
      if (err instanceof GeminiError) {
        throw err;
      }
      if (controller.signal.aborted) {
        throw new GeminiError('timeout');
      }
      throw new GeminiError('network');
    } finally {
      clearTimeout(timer);
    }
  }

  private readText(parsed: GeminiResponse): string {
    const candidates = parsed.candidates || [];
    const first = candidates[0];
    if (!first) {
      throw new GeminiError('no_candidate');
    }
    if (first.finishReason === 'MAX_TOKENS') {
      throw new GeminiError(GEMINI_REASON_MAX_TOKENS);
    }
    const parts = (first.content && first.content.parts) || [];
    const texts = parts.map((part) => part.text || '');
    const text = texts.join('');
    if (!text) {
      throw new GeminiError(`empty_${first.finishReason || 'unknown'}`);
    }
    return text;
  }

  private parseJson(text: string): unknown {
    try {
      return JSON.parse(text) as unknown;
    } catch {
      throw new GeminiError('bad_json');
    }
  }
}
