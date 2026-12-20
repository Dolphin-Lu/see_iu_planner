import 'server-only';
import { Env } from '~/backend/config/env';
import {
  GEMINI_BASE_URL,
  GEMINI_MAX_OUTPUT_TOKENS,
  GEMINI_TIMEOUT_MS,
} from '~/backend/config/extractConfig';
import { EXTRACTION_SYSTEM_PROMPT, PASTE_SYSTEM_PROMPT } from '~/backend/config/extractionPrompt';
import { GEMINI_RESPONSE_SCHEMA } from '~/backend/config/geminiSchema';
import type { AllowedMimeType } from './FileSignatureDetector';

// Loi tu Gemini. reason chi la ma ngan de ghi log server, khong chua key hay noi dung file.
export class GeminiError extends Error {
  constructor(readonly reason: string) {
    super('Gemini request failed');
  }
}

export interface DocumentExtractor {
  extract(bytes: Uint8Array, mimeType: AllowedMimeType): Promise<unknown>;
  extractText(text: string): Promise<unknown>;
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

  private async run(systemPrompt: string, parts: GeminiRequestPart[]): Promise<unknown> {
    const requestBody = this.buildRequestBody(systemPrompt, parts);
    const parsed = await this.post(requestBody);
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

  private async post(requestBody: string): Promise<GeminiResponse> {
    const apiKey = Env.geminiApiKey;
    const url = `${GEMINI_BASE_URL}/${encodeURIComponent(Env.geminiModel)}:generateContent`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);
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
