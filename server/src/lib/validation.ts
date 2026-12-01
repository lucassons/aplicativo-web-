import type { z } from 'zod';
import { HttpError } from './errors';

/** Valida dados com um schema zod e lança HttpError 400 com detalhes por campo. */
export function parseOrThrow<S extends z.ZodType>(schema: S, data: unknown): z.infer<S> {
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  const details = result.error.issues.map((issue) => ({
    path: issue.path.map(String).join('.'),
    message: issue.message,
  }));
  const first = details[0];
  const message = first ? (first.path ? `${first.path}: ${first.message}` : first.message) : 'Dados inválidos.';
  throw new HttpError(400, 'VALIDATION_ERROR', message, details);
}

/** Lê o corpo JSON da requisição com tratamento de erro amigável. */
export async function readJson(req: { json: () => Promise<unknown> }): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new HttpError(400, 'INVALID_JSON', 'O corpo da requisição precisa ser um JSON válido.');
  }
}
