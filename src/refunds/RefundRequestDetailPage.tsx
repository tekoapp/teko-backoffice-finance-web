import { RequirePermission, usePermission } from '@konnectere/auth-web';
import { ProblemError } from '@konnectere/contracts';
import {
  Alert,
  AlertDescription,
  Button,
  EmptyState,
  ErrorState,
  PageHeader,
  Spinner,
  useI18n,
  useT,
} from '@konnectere/ui';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { financeMessages } from '../i18n/messages';
import { PAGE_PERMISSION, PAYMENTS_AUDIT_PERMISSION } from '../permissions';
import { usePayment, useRefundRequest } from './api';
import { INSTANT } from './dates';
import { DecisionDialog, type DecisionOutcome } from './DecisionDialog';
import { Fields, Panel } from './Fields';
import { buildHistory } from './history';
import { HistoryPanel } from './HistoryPanel';
import { PaymentPanel } from './PaymentPanel';
import { StatusBadge } from './StatusBadge';
import type { Decision, RefundRequest } from './types';
import { useEnumLabel } from './use-enum-label';
import { useMoney } from './use-money';

function RequestPanel({ request }: { request: RefundRequest }) {
  const t = useT(financeMessages.ns);
  const { formatDate } = useI18n();
  const money = useMoney();
  const label = useEnumLabel();
  const amount = (value: number) => money(value, request.currencyCode);

  return (
    <Panel title={t('section.request')}>
      <Fields
        items={[
          [t('field.status'), <StatusBadge key="status" status={request.status} />],
          [t('field.createdAt'), formatDate(request.createdAt, INSTANT)],
          [
            t('field.requestedBy'),
            `${request.requestedBy.firstName} ${request.requestedBy.lastName}`,
          ],
          [t('field.amount'), request.amount === null ? t('amount.full') : amount(request.amount)],
          [t('field.refundable'), amount(request.refundableAmount)],
          [t('field.total'), amount(request.paymentTotalAmount)],
          [t('field.paymentStatus'), label('paymentStatus', request.paymentStatus)],
          [t('field.reason'), request.reason],
          ...(request.refundTransactionRef
            ? ([[t('field.refundTransaction'), request.refundTransactionRef]] as [string, string][])
            : []),
        ]}
      />
    </Panel>
  );
}

function Actions({ request }: { request: RefundRequest }) {
  const t = useT(financeMessages.ns);
  const [decision, setDecision] = useState<Decision>();
  const [outcome, setOutcome] = useState<DecisionOutcome>();
  const open = (next: Decision) => {
    setOutcome(undefined);
    setDecision(next);
  };

  return (
    <>
      {outcome && (
        <Alert
          variant={outcome.kind === 'done' ? 'success' : 'warning'}
          role={outcome.kind === 'done' ? 'status' : 'alert'}
        >
          <AlertDescription>
            {outcome.kind === 'done'
              ? t('decision.done')
              : (outcome.message ?? t('decision.conflict'))}
          </AlertDescription>
        </Alert>
      )}
      {request.status === 'PENDING' &&
        (request.processingAt ? (
          <Alert variant="info" role="status">
            <AlertDescription>{t('decision.processing')}</AlertDescription>
          </Alert>
        ) : (
          <div className="flex gap-2">
            <Button onClick={() => open('approve')}>{t('approve.action')}</Button>
            <Button variant="destructive" onClick={() => open('reject')}>
              {t('reject.action')}
            </Button>
          </div>
        ))}
      {decision && (
        <DecisionDialog
          decision={decision}
          request={request}
          onClose={(result) => {
            setDecision(undefined);
            setOutcome(result);
          }}
        />
      )}
    </>
  );
}

function Content({ id }: { id: string }) {
  const t = useT(financeMessages.ns);
  const canAuditPayments = usePermission(PAYMENTS_AUDIT_PERMISSION);
  const query = useRefundRequest(id);
  const payment = usePayment(query.data?.paymentReferenceId, canAuditPayments);
  const status = query.error instanceof ProblemError ? query.error.status : undefined;
  const back = (
    <Button variant="outline" asChild>
      <Link to="/finance">{t('detail.back')}</Link>
    </Button>
  );

  if (query.isPending) return <Spinner label={t('state.loading')} />;
  // El BFF rechaza con 400 un identificador mal formado: para quien navega es lo mismo que un 404.
  if (status === 404 || status === 400) {
    return <EmptyState title={t('detail.notFound')} action={back} />;
  }
  if (status === 403) {
    return <ErrorState title={t('state.forbidden')} description={t('state.forbiddenHint')} />;
  }
  if (!query.data) return <ErrorState onRetry={() => void query.refetch()} />;

  const request = query.data;
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t('detail.title')} actions={back} />
      <Actions request={request} />
      <RequestPanel request={request} />
      {canAuditPayments && <PaymentPanel query={payment} />}
      <HistoryPanel events={buildHistory(request, payment.data)} currency={request.currencyCode} />
    </div>
  );
}

/** Detalle de una solicitud con su pago, historial y las acciones de aprobar o rechazar. */
export function RefundRequestDetailPage() {
  const { referenceId = '' } = useParams();
  return (
    <RequirePermission permission={PAGE_PERMISSION}>
      <Content key={referenceId} id={referenceId} />
    </RequirePermission>
  );
}
