import {
  createEventBus,
  createFetchHttpClient,
  moduleSchema,
  type ModuleContext,
} from '@konnectere/contracts';
import { describe, expect, it } from 'vitest';
import { getHttpClient } from './api/client';
import { finanzasModule } from './module';

const context = (locale: string): ModuleContext => ({
  http: createFetchHttpClient({ moduleId: 'finanzas' }),
  env: {},
  events: createEventBus(),
  session: { current: () => null, can: () => false, subscribe: () => () => undefined },
  i18n: { locale },
});

describe('manifest finanzasModule', () => {
  it('cumple el contrato: id, basePath y rutas relativas', () => {
    expect(() => moduleSchema.parse(finanzasModule)).not.toThrow();
    expect(finanzasModule).toMatchObject({ id: 'finanzas', basePath: '/finanzas' });
    const paths = finanzasModule.routes.private.map((r) => r.path ?? '(index)');
    expect(paths.every((p) => !p.startsWith('/'))).toBe(true);
  });

  it('protege la entrada del menú con teko:payments-refund.manage', () => {
    const [item] = finanzasModule.navigation;

    expect(item).toMatchObject({ path: '/finanzas', permission: 'teko:payments-refund.manage' });
    expect(finanzasModule.permissions).toContain('teko:payments-refund.manage');
  });

  it('al iniciar usa el cliente HTTP con base /api/finanzas/v1', async () => {
    await finanzasModule.init?.(context('es'));

    expect(getHttpClient().baseUrl).toBe('/api/finanzas/v1');
  });

  it.each([
    ['es', 'Finanzas'],
    ['en', 'Finance'],
    ['pt', 'Finanzas'],
  ])('al iniciar etiqueta el menú según el idioma %s', async (locale, label) => {
    await finanzasModule.init?.(context(locale));

    expect(finanzasModule.navigation[0]?.label).toBe(label);
  });
});
