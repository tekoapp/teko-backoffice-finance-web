import type { Permission } from '@konnectere/contracts';

/** Permiso de las pantallas del módulo y de las decisiones (lo vuelven a validar el BFF y el core). */
export const PAGE_PERMISSION: Permission = 'teko:payments-refund.manage';

/** Habilita el bloque del pago en el detalle. */
export const PAYMENTS_AUDIT_PERMISSION: Permission = 'teko:payments-audit.read';
