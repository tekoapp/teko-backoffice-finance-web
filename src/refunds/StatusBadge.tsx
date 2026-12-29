import { Badge, useT } from '@konnectere/ui';
import { financeMessages } from '../i18n/messages';
import type { RefundStatus } from './types';

const VARIANT = {
  PENDING: 'warning',
  APPROVED: 'success',
  REJECTED: 'destructive',
  CANCELLED: 'secondary',
} as const satisfies Record<RefundStatus, string>;

export function StatusBadge({ status }: { status: RefundStatus }) {
  const t = useT(financeMessages.ns);
  return <Badge variant={VARIANT[status]}>{t(`status.${status}`)}</Badge>;
}
