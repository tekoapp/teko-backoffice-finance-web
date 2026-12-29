import { defineMessages, type Messages } from '@konnectere/ui';

const es = {
  'nav.group': 'Finanzas',
  'page.title': 'Solicitudes de reembolso',
  'page.description': 'Las solicitudes de reembolso se construyen en la próxima etapa.',
} satisfies Messages;

const en: Record<keyof typeof es, string> = {
  'nav.group': 'Finance',
  'page.title': 'Refund requests',
  'page.description': 'Refund requests are built in the next stage.',
};

/** Catálogo del módulo: el namespace es su `id`, así el shell re-traduce el menú al cambiar de idioma. */
export const finanzasMessages = defineMessages('finanzas', { es, en });
