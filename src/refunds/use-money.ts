import { useI18n } from '@konnectere/ui';
import { useCallback } from 'react';

export function useMoney() {
  const { formatNumber } = useI18n();
  return useCallback(
    (amount: number, currency: string) => formatNumber(amount, { style: 'currency', currency }),
    [formatNumber],
  );
}
