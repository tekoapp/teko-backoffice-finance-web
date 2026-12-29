import { moduleSchema } from '@konnectere/contracts';
import { describe, expect, it } from 'vitest';
import { finanzasModule } from './module';

describe('manifest finanzasModule', () => {
  it('cumple el contrato: id, basePath, rutas relativas y permisos del módulo', () => {
    expect(() => moduleSchema.parse(finanzasModule)).not.toThrow();
    expect(finanzasModule).toMatchObject({ id: 'finanzas', basePath: '/finanzas' });
    const paths = finanzasModule.routes.private.map((r) => r.path ?? '(index)');
    expect(paths.every((p) => !p.startsWith('/'))).toBe(true);
    expect((finanzasModule.permissions ?? []).every((p) => p.startsWith('finanzas:'))).toBe(true);
  });

  it('la navegación agrupa las pantallas bajo /finanzas', () => {
    const [group] = finanzasModule.navigation;
    expect(group?.path).toBe('/finanzas');
    expect((group?.children ?? []).every((i) => i.path.startsWith('/finanzas'))).toBe(true);
  });
});
