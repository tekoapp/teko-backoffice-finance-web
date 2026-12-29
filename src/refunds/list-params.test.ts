import { describe, expect, it } from 'vitest';
import { parseListParams, toSearchParams } from './list-params';

describe('parámetros de la lista', () => {
  it('usa los valores por defecto ante una URL vacía o inválida', () => {
    const params = parseListParams(
      new URLSearchParams('status=OTRO&from=ayer&page=-2&size=999&sort=nombre'),
    );

    expect(params).toEqual({
      status: undefined,
      from: undefined,
      to: undefined,
      page: 1,
      size: 20,
      sort: { field: 'createdAt', desc: true },
    });
  });

  it('conserva en la URL solo lo que difiere del valor por defecto', () => {
    const search = 'status=APPROVED&from=2026-12-01&to=2026-12-09&page=3&size=50&sort=amount';

    expect(toSearchParams(parseListParams(new URLSearchParams(search))).toString()).toBe(search);
    expect(toSearchParams(parseListParams(new URLSearchParams())).toString()).toBe('');
  });
});
