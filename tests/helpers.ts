import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { AppSettings } from '../shared/types';
import { createApp } from '../server/app';
import { loadConfig } from '../server/config';
import { createContext } from '../server/context';
import { openDatabase } from '../server/db/database';
import type { ProviderRegistry } from '../server/providers';
import type { ImageGenerationRequest, ImageProvider } from '../server/providers/types';
import { LocalStorageDriver } from '../server/storage/local';

export const SETUP_TOKEN = 'test-setup-token-0123456789';
export const PASSWORD = 'senha-super-secreta';

/** PNG 1x1 válido. */
export const PNG_1X1 = new Uint8Array(
  Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64'),
);

export function sampleInfluencer(overrides: Record<string, unknown> = {}) {
  return {
    stageName: 'Luna Vale',
    handle: 'luna.vale',
    bio: 'Criadora de conteúdo de moda sustentável.',
    age: 26,
    niche: 'fashion',
    nicheDetail: 'moda sustentável',
    personalityTraits: ['charismatic', 'warm'],
    personalityNotes: 'Fala de forma leve e próxima.',
    appearance: {
      presentation: 'feminine',
      skinTone: 'olive',
      faceShape: 'oval',
      eyeColor: 'green',
      hairColor: 'dark-brown',
      hairTexture: 'wavy',
      hairLength: 'long',
      hairStyle: 'loose',
      facialFeatures: ['freckles'],
      bodyType: 'athletic',
      height: 'average',
      clothingStyle: 'minimalist',
      clothingNotes: 'linho e tons neutros',
      accessories: ['earrings'],
      makeup: 'natural',
      photoStyle: 'lifestyle',
      lighting: 'golden-hour',
      colorPalette: 'earthy',
      visualNotes: '',
    },
    freeDescription: 'Sorriso largo, sardas leves no nariz.',
    identityNotes: '',
    ...overrides,
  };
}

export class FakeProvider implements ImageProvider {
  readonly id = 'gemini' as const;
  readonly name = 'Fake';
  readonly model = 'fake-image-model';
  readonly supportsReferences = true;
  readonly maxReferences = 3;
  calls: ImageGenerationRequest[] = [];
  failWith: Error | null = null;
  async generate(req: ImageGenerationRequest) {
    this.calls.push(req);
    if (this.failWith) throw this.failWith;
    return { data: PNG_1X1, mimeType: 'image/png', model: this.model };
  }
  async testConnection() {
    return 'ok';
  }
}

export function fakeRegistry(provider: ImageProvider): ProviderRegistry {
  return {
    active: (s: AppSettings) => (s.imageProvider === 'none' ? null : provider),
    get: () => provider,
    status: () => [],
  };
}

export function createTestApp(opts: { env?: Record<string, string>; providers?: ProviderRegistry } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-test-'));
  const config = loadConfig({ NODE_ENV: 'test', DATA_DIR: dir, OWNER_SETUP_TOKEN: SETUP_TOKEN, ...opts.env });
  const db = openDatabase(':memory:');
  const storage = new LocalStorageDriver(dir);
  const ctx = createContext({ config, db, storage, providers: opts.providers });
  const app = createApp(ctx);
  let cookie = '';

  async function request(
    method: string,
    url: string,
    body?: unknown,
    options: { auth?: boolean; headers?: Record<string, string> } = {},
  ) {
    const headers: Record<string, string> = { 'x-nexus-request': '1', ...options.headers };
    if (cookie && options.auth !== false) headers.cookie = cookie;
    const init: RequestInit = { method, headers };
    if (body instanceof FormData) init.body = body;
    else if (body !== undefined) {
      headers['content-type'] = 'application/json';
      init.body = JSON.stringify(body);
    }
    const res = await app.request(`http://localhost${url}`, init);
    const setCookie = res.headers.get('set-cookie');
    if (setCookie?.startsWith('nexus_session=')) cookie = setCookie.split(';')[0]!;
    return res;
  }

  async function json<T = any>(method: string, url: string, body?: unknown, options?: Parameters<typeof request>[3]) {
    const res = await request(method, url, body, options);
    return { status: res.status, body: (await res.json()) as T, res };
  }

  async function setupOwner() {
    const res = await request('POST', '/api/auth/setup', { setupToken: SETUP_TOKEN, username: 'dono', password: PASSWORD });
    if (res.status !== 201) throw new Error(`setup falhou: ${res.status} ${await res.text()}`);
  }

  function cleanup() {
    db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }

  return { app, ctx, dir, request, json, setupOwner, cleanup, clearCookie: () => (cookie = '') };
}

export async function createInfluencer(t: ReturnType<typeof createTestApp>, overrides: Record<string, unknown> = {}) {
  const { status, body } = await t.json('POST', '/api/influencers', sampleInfluencer(overrides));
  if (status !== 201) throw new Error(`criar personagem falhou: ${status} ${JSON.stringify(body)}`);
  return body.influencer as { id: string; handle: string; mainImageId: string | null };
}

export function uploadForm(fields: Record<string, string> = {}, bytes: Uint8Array = PNG_1X1, name = 'foto.png') {
  const form = new FormData();
  form.append('file', new Blob([bytes as Uint8Array<ArrayBuffer>], { type: 'image/png' }), name);
  for (const [k, v] of Object.entries(fields)) form.append(k, v);
  return form;
}
