import {
  createEventBus,
  createFetchHttpClient,
  moduleSchema,
  type ModuleContext,
} from '@konnectere/contracts';
import { describe, expect, it } from 'vitest';
import { getHttpClient } from './api/client';
import { financeModule } from './module';

const context = (locale: string): ModuleContext => ({
  http: createFetchHttpClient({ moduleId: 'finance' }),
  env: {},
  events: createEventBus(),
  session: { current: () => null, can: () => false, subscribe: () => () => undefined },
  i18n: { locale },
});

describe('manifest financeModule', () => {
  it('cumple el contrato: id, basePath y rutas relativas', () => {
    expect(() => moduleSchema.parse(financeModule)).not.toThrow();
    expect(financeModule).toMatchObject({ id: 'finance', basePath: '/finance' });
    const paths = financeModule.routes.private.map((r) => r.path ?? '(index)');
    expect(paths.every((p) => !p.startsWith('/'))).toBe(true);
  });

  it('protege la entrada del menú con teko:payments-refund.manage', () => {
    const [item] = financeModule.navigation;

    expect(item).toMatchObject({ path: '/finance', permission: 'teko:payments-refund.manage' });
    expect(financeModule.permissions).toContain('teko:payments-refund.manage');
  });

  it('expone la lista y el detalle', () => {
    const paths = financeModule.routes.private.map((route) => route.path ?? '(index)');

    expect(paths).toEqual(['(index)', ':referenceId']);
  });

  it('al iniciar usa el cliente HTTP con base /api/finance/v1', async () => {
    await financeModule.init?.(context('es'));

    expect(getHttpClient().baseUrl).toBe('/api/finance/v1');
  });

  it.each([
    ['es', 'Finanzas'],
    ['en', 'Finance'],
    ['pt', 'Finanzas'],
  ])('al iniciar etiqueta el menú según el idioma %s', async (locale, label) => {
    await financeModule.init?.(context(locale));

    expect(financeModule.navigation[0]?.label).toBe(label);
  });
});
