import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { emptyInfluencerInput, type InfluencerInput } from '@nexus/shared';
import { createApp } from '../src/app';
import { createDeps } from '../src/bootstrap';
import { loadConfig } from '../src/config';
import type { FetchLike } from '../src/providers/types';

/** PNG 1x1 válido. */
export const PNG_1PX = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

export const ORIGIN = 'http://localhost';

export function createTestServer(env: Record<string, string> = {}, fetchImpl?: FetchLike) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-test-'));
  const config = loadConfig({ NODE_ENV: 'test', DATA_DIR: dataDir, ...env });
  const deps = createDeps(config, { fetchImpl });
  const app = createApp(deps);
  let cookie = '';

  async function request(method: string, url: string, body?: unknown, extraHeaders: Record<string, string> = {}) {
    const headers: Record<string, string> = { host: 'localhost', origin: ORIGIN, ...extraHeaders };
    if (cookie) headers.cookie = cookie;
    let payload: BodyInit | undefined;
    if (body instanceof FormData) payload = body;
    else if (body !== undefined) {
      headers['content-type'] = 'application/json';
      payload = JSON.stringify(body);
    }
    const res = await app.request(`http://localhost${url}`, { method, headers, body: payload });
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) {
      const pair = setCookie.split(';')[0]!;
      cookie = pair.endsWith('=') ? '' : pair;
    }
    return res;
  }

  return {
    app,
    deps,
    dataDir,
    request,
    get: (url: string, headers?: Record<string, string>) => request('GET', url, undefined, headers),
    post: (url: string, body?: unknown, headers?: Record<string, string>) => request('POST', url, body, headers),
    put: (url: string, body?: unknown) => request('PUT', url, body),
    patch: (url: string, body?: unknown) => request('PATCH', url, body),
    del: (url: string) => request('DELETE', url),
    setCookie: (value: string) => {
      cookie = value;
    },
    getCookie: () => cookie,
    cleanup: () => {
      deps.db.close();
      fs.rmSync(dataDir, { recursive: true, force: true });
    },
  };
}

export type TestServer = ReturnType<typeof createTestServer>;

export const SETUP_TOKEN = 'test-setup-token-0123456789';
export const PASSWORD = 'senha-muito-segura-123';

export async function setupOwner(server: TestServer) {
  const res = await server.post('/api/auth/setup', { token: SETUP_TOKEN, username: 'dono', password: PASSWORD });
  if (res.status !== 201) throw new Error(`setup falhou: ${res.status} ${await res.text()}`);
}

export function influencerPayload(overrides: Partial<InfluencerInput> = {}): InfluencerInput {
  return {
    ...emptyInfluencerInput(),
    name: 'Luna Vega',
    handle: 'luna.vega',
    age: 27,
    niche: 'travel',
    bio: 'Personagem fictícia de viagens.',
    ...overrides,
  };
}

export function imageForm(fields: Record<string, string>, file: Buffer = PNG_1PX, name = 'ref.png') {
  const form = new FormData();
  form.append('file', new Blob([new Uint8Array(file)], { type: 'image/png' }), name);
  for (const [k, v] of Object.entries(fields)) form.append(k, v);
  return form;
}
