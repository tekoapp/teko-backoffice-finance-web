/**
 * Suite: aporte del módulo al buscador global
 * Tipo: unitaria   Prioridad: P2
 * Precondiciones: ninguna.
 */
import { describe, expect, it } from 'vitest';
import { financeModule } from './module';

describe('aporte al buscador global', () => {
  it('cada sinónimo apunta a una entrada del menú', () => {
    const flatten = (items: typeof financeModule.navigation): string[] =>
      items.flatMap((item) => [item.id, ...flatten(item.children ?? [])]);
    const ids = flatten(financeModule.navigation);

    expect(ids).toEqual(expect.arrayContaining(Object.keys(financeModule.palette.keywords ?? {})));
  });
});
