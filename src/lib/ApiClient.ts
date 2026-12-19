import type { ApiResponse } from '~/types/api';

export interface ApiCallResult {
  ok: boolean;
  status: number;
  body: ApiResponse;
}

export class ApiClient {
  constructor(private readonly baseUrl: string = '/api/progress') {}

  async post(action: string, payload: object): Promise<ApiCallResult> {
    const url = `${this.baseUrl}?action=${action}`;
    const headers = { 'Content-Type': 'application/json' };
    const bodyText = JSON.stringify(payload);
    const response = await fetch(url, { method: 'POST', headers, body: bodyText });
    return this.readResult(response);
  }

  async get(action: string, extraQuery: string): Promise<ApiCallResult> {
    const url = `${this.baseUrl}?action=${action}${extraQuery}`;
    const response = await fetch(url);
    return this.readResult(response);
  }

  private async readResult(response: Response): Promise<ApiCallResult> {
    const body = (await response.json()) as ApiResponse;
    return { ok: response.ok, status: response.status, body };
  }
}
