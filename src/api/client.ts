import type { HttpClient } from '@konnectere/contracts';

let current: HttpClient | undefined;

/** La fija `init(ctx)`: cliente del shell con base `/api/finance/v1` (cookie de sesión y CSRF incluidos). */
export function setHttpClient(client: HttpClient): void {
  current = client;
}

export function getHttpClient(): HttpClient {
  if (!current) throw new Error('El módulo finance no está inicializado');
  return current;
}
