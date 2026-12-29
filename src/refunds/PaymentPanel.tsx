import { ProblemError } from '@konnectere/contracts';
import { ErrorState, Spinner, useI18n, useT } from '@konnectere/ui';
import type { UseQueryResult } from '@tanstack/react-query';
import { financeMessages } from '../i18n/messages';
import { INSTANT } from './dates';
import { Fields, Panel } from './Fields';
import type { Payment } from './types';
import { useEnumLabel } from './use-enum-label';
import { useMoney } from './use-money';

function PaymentFields({ payment }: { payment: Payment }) {
  const t = useT(financeMessages.ns);
  const { formatDate } = useI18n();
  const money = useMoney();
  const label = useEnumLabel();
  const amount = (value: number) => money(value, payment.currencyCode);

  return (
    <Fields
      items={[
        [t('field.payer'), `${payment.payer.firstName} ${payment.payer.lastName}`],
        [t('field.email'), payment.payer.email],
        [
          t('field.professional'),
          payment.professional
            ? `${payment.professional.firstName} ${payment.professional.lastName}`
            : '—',
        ],
        [t('field.paymentStatus'), label('paymentStatus', payment.status)],
        [t('field.method'), label('method', payment.paymentMethod)],
        [t('field.provider'), payment.gatewayProvider ?? payment.paymentProvider],
        [t('field.baseAmount'), amount(payment.amount)],
        [t('field.total'), amount(payment.totalAmount)],
        [t('field.refunded'), amount(payment.refundedAmount)],
        [t('field.transaction'), payment.transactionId],
        [t('field.paidAt'), payment.paidAt ? formatDate(payment.paidAt, INSTANT) : '—'],
      ]}
    />
  );
}

export function PaymentPanel({ query }: { query: UseQueryResult<Payment> }) {
  const t = useT(financeMessages.ns);
  const forbidden = query.error instanceof ProblemError && query.error.status === 403;

  return (
    <Panel title={t('section.payment')}>
      {query.isPending && <Spinner label={t('state.loading')} />}
      {query.isError && (
        <ErrorState
          description={t(forbidden ? 'state.forbidden' : 'state.paymentError')}
          {...(forbidden ? {} : { onRetry: () => void query.refetch() })}
        />
      )}
      {query.data && <PaymentFields payment={query.data} />}
    </Panel>
  );
}
