import { defineModule, type KonnectereModule, type NavItem } from '@konnectere/contracts';
import { setHttpClient } from './api/client';
import {
  GENERATED_PERMISSIONS,
  generatedNavigation,
  generatedRoutes,
  initGenerated,
} from './generated';
import { financeMessages } from './i18n/messages';
import { PAGE_PERMISSION, PAYMENTS_AUDIT_PERMISSION } from './permissions';
import { RefundRequestDetailPage } from './refunds/RefundRequestDetailPage';
import { RefundRequestsPage } from './refunds/RefundRequestsPage';

export const BASE_PATH = '/finance';
const DEFAULT_LOCALE = 'es';

/** Navegación del módulo: la entrada del grupo, con las pantallas generadas por `knx:crud` como hijas. */
function buildNavigation(locale: string): NavItem[] {
  const { es, ...others } = financeMessages.messages;
  return [
    {
      id: 'finance',
      label: (others[locale] ?? es)?.['nav.group'] ?? 'Finanzas',
      path: BASE_PATH,
      icon: 'credit-card',
      order: 200,
      permission: PAGE_PERMISSION,
      children: generatedNavigation(locale),
    },
  ];
}

/** Manifest del MFE `finance` (basePath `/finance`, BFF `/api/finance/v1`). */
export const financeModule: KonnectereModule = defineModule({
  id: 'finance',
  displayName: 'Finanzas',
  version: __MODULE_VERSION__,
  basePath: BASE_PATH,
  permissions: [PAGE_PERMISSION, PAYMENTS_AUDIT_PERMISSION, ...GENERATED_PERMISSIONS],
  navigation: buildNavigation(DEFAULT_LOCALE),
  routes: {
    private: [
      { index: true, element: <RefundRequestsPage /> },
      { path: ':referenceId', element: <RefundRequestDetailPage /> },
      ...generatedRoutes,
    ],
  },
  init(ctx) {
    setHttpClient(ctx.http);
    initGenerated(ctx);
    // El manifest se crea al importar (sin locale): al iniciar se re-etiqueta la navegación.
    financeModule.navigation.splice(
      0,
      financeModule.navigation.length,
      ...buildNavigation(ctx.i18n?.locale ?? DEFAULT_LOCALE),
    );
  },
});

export default financeModule;
