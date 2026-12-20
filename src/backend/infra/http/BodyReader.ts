import 'server-only';
import { request as requestErrors } from '~/backend/constants/errors';
import { AppError } from '~/backend/errors/AppError';
import type { RequestBody } from '~/shared/types/api';

// Doc body toi da maxBytes; vuot thi dung doc va tra null (tranh nap ca file lon vao RAM).
export class BodyReader {
  async readLimited(request: Request, maxBytes: number): Promise<Uint8Array | null> {
    const declared = Number(request.headers.get('content-length') || 0);
    if (declared > maxBytes) {
      return null;
    }
    if (!request.body) {
      return new Uint8Array(0);
    }
    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      total += value.length;
      if (total > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
    return this.join(chunks, total);
  }

  // Kieu long le (progress): rong -> {}, khong phai object -> {}, JSON hong hoac vuot gioi han -> BadBodyError.
  async readJsonLenient(request: Request, maxBytes: number): Promise<RequestBody> {
    const raw = await this.readLimited(request, maxBytes);
    if (!raw) {
      throw new AppError(requestErrors.BAD_BODY);
    }
    if (raw.length === 0) {
      return {};
    }
    try {
      const text = new TextDecoder().decode(raw);
      const parsed: unknown = JSON.parse(text);
      if (parsed && typeof parsed === 'object') {
        return parsed as RequestBody;
      }
      return {};
    } catch {
      throw new AppError(requestErrors.BAD_BODY);
    }
  }

  // Kieu nghiem (extract): chi nhan object thuong; vuot gioi han, JSON hong hay khong phai object -> BAD_BODY.
  async readJsonStrict(request: Request, maxBytes: number): Promise<Record<string, unknown>> {
    const raw = await this.readLimited(request, maxBytes);
    if (!raw) {
      throw new AppError(requestErrors.BAD_BODY);
    }
    const text = new TextDecoder().decode(raw);
    const parsed = this.parseObject(text);
    if (!parsed || Array.isArray(parsed)) {
      throw new AppError(requestErrors.BAD_BODY);
    }
    return parsed as Record<string, unknown>;
  }

  private parseObject(text: string): object | null {
    try {
      const parsed: unknown = JSON.parse(text);
      if (parsed && typeof parsed === 'object') {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  }

  private join(chunks: Uint8Array[], total: number): Uint8Array {
    const joined = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      joined.set(chunk, offset);
      offset += chunk.length;
    }
    return joined;
  }
}
