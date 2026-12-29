import { HttpResponse } from 'msw';

/** Respuesta RFC 9457 como la del core-bff. */
export const problem = (status: number, detail: string) =>
  HttpResponse.json(
    { type: 'about:blank', title: 'Error', status, detail, code: 'ERROR' },
    { status, headers: { 'content-type': 'application/problem+json' } },
  );
