import { type APIRequestContext, type APIResponse } from '@playwright/test';

export class ApiHelper {
  constructor(
    private readonly request: APIRequestContext,
    private readonly baseUrl = process.env.API_BASE_URL,
  ) {}

  async get(path: string): Promise<APIResponse> {
    return this.request.get(this.resolveUrl(path));
  }

  async post(path: string, data?: unknown): Promise<APIResponse> {
    return this.request.post(this.resolveUrl(path), { data });
  }

  private resolveUrl(path: string): string {
    if (/^https?:\/\//i.test(path)) return path;
    if (!this.baseUrl) throw new Error('Set API_BASE_URL before making API requests.');
    return new URL(path.replace(/^\//, ''), `${this.baseUrl.replace(/\/+$/, '')}/`).toString();
  }
}
