import { useT } from '@konnectere/ui';
import { useCallback } from 'react';
import { financeMessages } from '../i18n/messages';

/** Traduce un valor enumerado del core; uno que todavía no está en el catálogo se muestra tal cual. */
export function useEnumLabel() {
  const t = useT(financeMessages.ns);
  return useCallback(
    (group: 'paymentStatus' | 'method', value: string): string => {
      const key = `${group}.${value}`;
      return Object.hasOwn(financeMessages.messages.es ?? {}, key) ? t(key) : value;
    },
    [t],
  );
}
