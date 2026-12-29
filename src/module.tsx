import { defineModule, type KonnectereModule, type NavItem } from '@konnectere/contracts';
import {
  GENERATED_PERMISSIONS,
  generatedNavigation,
  generatedRoutes,
  initGenerated,
} from './generated';

export const BASE_PATH = '/finanzas';
const DEFAULT_LOCALE = 'es';

/** Navegación del módulo: un grupo con las pantallas generadas por `knx:crud` (una entrada por recurso con listado). */
function buildNavigation(locale: string): NavItem[] {
  return [
    {
      id: 'finanzas',
      label: 'Finanzas',
      path: BASE_PATH,
      icon: 'briefcase',
      order: 100,
      children: generatedNavigation(locale),
    },
  ];
}

/**
 * Manifest del MFE `finanzas` (basePath `/finanzas`, BFF `/api/finanzas/v1`). Nace vacío: las pantallas salen de
 * `pnpm knx:crud --openapi <url|archivo> --module finanzas --resources all --out <este repo>` (src/generated/). Las
 * pantallas propias se suman a `routes.private` y a la navegación junto a las generadas.
 */
export const finanzasModule: KonnectereModule = defineModule({
  id: 'finanzas',
  displayName: 'Finanzas',
  version: __MODULE_VERSION__,
  basePath: BASE_PATH,
  permissions: [...GENERATED_PERMISSIONS],
  navigation: buildNavigation(DEFAULT_LOCALE),
  routes: { private: [...generatedRoutes] },
  init(ctx) {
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
