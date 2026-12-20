import type { ExtractApiBody } from '~/shared/types/extraction';

export interface ExtractCallResult {
  ok: boolean;
  status: number;
  body: ExtractApiBody;
}

// Loi tu proxy/Next co the khong phai JSON: coi nhu body loi rong.
export async function readExtractResult(response: Response): Promise<ExtractCallResult> {
  try {
    const body = (await response.json()) as ExtractApiBody;
    return { ok: response.ok, status: response.status, body };
  } catch {
    return { ok: false, status: response.status, body: { ok: false } };
  }
}
