import { SessionProvider, type AuthClient, type AuthSession } from '@konnectere/auth-web';
import { createFetchHttpClient, type Permission } from '@konnectere/contracts';
import { I18nProvider } from '@konnectere/ui';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, type RenderResult } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { setHttpClient } from '../api/client';
import { financeModule } from '../module';

export interface RenderOptions {
  path?: string;
  permissions?: Permission[];
  locale?: string;
}

/** Monta las rutas del módulo como lo haría el shell: idioma, caché, sesión, router y cliente HTTP. */
export function renderModule({
  path = '/finance',
  permissions = ['teko:payments-refund.manage'],
  locale = 'es',
}: RenderOptions = {}): RenderResult & { location: () => string } {
  setHttpClient(createFetchHttpClient({ moduleId: 'finance' }));
  const session = { permissions, expiresAt: Date.now() + 3_600_000 } as AuthSession;
  const auth = { session: () => Promise.resolve(session) } as AuthClient;
  const router = createMemoryRouter(
    [{ path: financeModule.basePath, children: financeModule.routes.private }],
    { initialEntries: [path] },
  );
  const view = render(
    <I18nProvider locale={locale} disablePersistence>
      <QueryClientProvider client={new QueryClient()}>
        <SessionProvider client={auth}>
          <RouterProvider router={router} />
        </SessionProvider>
      </QueryClientProvider>
    </I18nProvider>,
  );
  return {
    ...view,
    location: () => router.state.location.pathname + router.state.location.search,
  };
}
