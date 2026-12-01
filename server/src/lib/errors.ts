import type { ContentfulStatusCode } from 'hono/utils/http-status';

export interface ErrorDetail {
  path: string;
  message: string;
}

/** Erro de aplicação com status HTTP e código estável (consumido pelo frontend). */
export class HttpError extends Error {
  constructor(
    public readonly status: ContentfulStatusCode,
    public readonly code: string,
    message: string,
    public readonly details?: ErrorDetail[],
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export const notFound = (what = 'Registro') => new HttpError(404, 'NOT_FOUND', `${what} não encontrado.`);
export const badRequest = (message: string, details?: ErrorDetail[]) =>
  new HttpError(400, 'BAD_REQUEST', message, details);
export const conflict = (message: string) => new HttpError(409, 'CONFLICT', message);
