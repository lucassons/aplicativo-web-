import { Hono } from 'hono';
import { generationRequestSchema } from '@nexus/shared';
import { z } from 'zod';
import type { AppEnv, Deps } from '../context';
import { parseOrThrow, readJson } from '../lib/validation';

export function generationRoutes(deps: Deps) {
  const r = new Hono<AppEnv>();

  /** Mostra exatamente o prompt que seria enviado, sem chamar o provedor. */
  r.post('/preview', async (c) => {
    const input = parseOrThrow(generationRequestSchema, await readJson(c.req));
    return c.json(deps.generation.preview(input));
  });

  r.post('/', async (c) => {
    const input = parseOrThrow(generationRequestSchema, await readJson(c.req));
    return c.json(await deps.generation.generate(input), 201);
  });

  r.get('/', (c) => {
    const q = parseOrThrow(
      z.object({
        influencerId: z.string().max(64).optional(),
        limit: z.coerce.number().int().min(1).max(200).default(50),
      }),
      c.req.query(),
    );
    return c.json(deps.repos.generations.list(q));
  });

  return r;
}
