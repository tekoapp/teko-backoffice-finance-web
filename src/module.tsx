import { defineModule, type KonnectereModule, type NavItem } from '@konnectere/contracts';
import { setHttpClient } from './api/client';
import {
  GENERATED_PERMISSIONS,
  generatedNavigation,
  generatedRoutes,
  initGenerated,
} from './generated';
import { finanzasMessages } from './i18n/messages';
import { PlaceholderPage } from './pages/PlaceholderPage';
import { PAGE_PERMISSION } from './permissions';

export const BASE_PATH = '/finanzas';
const DEFAULT_LOCALE = 'es';

/** Navegación del módulo: la entrada del grupo, con las pantallas generadas por `knx:crud` como hijas. */
function buildNavigation(locale: string): NavItem[] {
  const { es, ...others } = finanzasMessages.messages;
  return [
    {
      id: 'finanzas',
      label: (others[locale] ?? es)?.['nav.group'] ?? 'Finanzas',
      path: BASE_PATH,
      icon: 'briefcase',
      order: 200,
      permission: PAGE_PERMISSION,
      children: generatedNavigation(locale),
    },
  ];
}

/** Manifest del MFE `finanzas` (basePath `/finanzas`, BFF `/api/finanzas/v1`). */
export const finanzasModule: KonnectereModule = defineModule({
  id: 'finanzas',
  displayName: 'Finanzas',
  version: __MODULE_VERSION__,
  basePath: BASE_PATH,
  permissions: [PAGE_PERMISSION, ...GENERATED_PERMISSIONS],
  navigation: buildNavigation(DEFAULT_LOCALE),
  routes: { private: [{ index: true, element: <PlaceholderPage /> }, ...generatedRoutes] },
  init(ctx) {
    setHttpClient(ctx.http);
    initGenerated(ctx);
    // El manifest se crea al importar (sin locale): al iniciar se re-etiqueta la navegación.
    finanzasModule.navigation.splice(
      0,
      finanzasModule.navigation.length,
      ...buildNavigation(ctx.i18n?.locale ?? DEFAULT_LOCALE),
    );
  },
});

export default finanzasModule;
