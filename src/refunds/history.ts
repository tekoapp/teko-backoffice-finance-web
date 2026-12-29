import type { Payment, RefundRequest } from './types';

export type HistoryKind =
  | 'paymentCreated'
  | 'paymentPaid'
  | 'requested'
  | 'processing'
  | 'approved'
  | 'rejected'
  | 'cancelled'
  | 'refund'
  | 'refundConfirmed';

export interface HistoryEvent {
  id: string;
  kind: HistoryKind;
  /** `null` cuando el core no registra la fecha (cancelación). */
  at: string | null;
  actor?: string | undefined;
  note?: string | undefined;
  amount?: number | undefined;
}

function requestEvents(request: RefundRequest): HistoryEvent[] {
  const { firstName, lastName } = request.requestedBy;
  const events: HistoryEvent[] = [
    {
      id: 'requested',
      kind: 'requested',
      at: request.createdAt,
      actor: `${firstName} ${lastName}`,
      note: request.reason,
    },
  ];
  if (request.status === 'PENDING' && request.processingAt) {
    events.push({ id: 'processing', kind: 'processing', at: request.processingAt });
  }
  if (request.status === 'APPROVED' || request.status === 'REJECTED') {
    events.push({
      id: 'decision',
      kind: request.status === 'APPROVED' ? 'approved' : 'rejected',
      at: request.decidedAt,
      actor: request.decidedBy ?? undefined,
      note: request.decisionReason ?? undefined,
    });
  }
  if (request.status === 'CANCELLED') {
    events.push({ id: 'cancelled', kind: 'cancelled', at: null });
  }
  return events;
}

function paymentEvents(payment: Payment): HistoryEvent[] {
  const events: HistoryEvent[] = [{ id: 'payment', kind: 'paymentCreated', at: payment.createdAt }];
  if (payment.paidAt) events.push({ id: 'paid', kind: 'paymentPaid', at: payment.paidAt });
  for (const refund of payment.refunds) {
    events.push({
      id: `refund-${refund.transactionId}`,
      kind: 'refund',
      at: refund.processedAt ?? refund.createdAt,
      amount: refund.amount,
      note: refund.failureReason ?? undefined,
    });
    if (refund.confirmedAt) {
      events.push({
        id: `confirmed-${refund.transactionId}`,
        kind: 'refundConfirmed',
        at: refund.confirmedAt,
        actor: refund.confirmedBy ?? undefined,
        note: refund.confirmationNote ?? undefined,
      });
    }
  }
  return events;
}

const time = (event: HistoryEvent): number =>
  event.at ? Date.parse(event.at) : Number.POSITIVE_INFINITY;

/** El core no guarda un historial: se arma con las fechas de la solicitud y, si se pueden ver, del pago. */
export function buildHistory(request: RefundRequest, payment?: Payment): HistoryEvent[] {
  // Ante la misma fecha, la decisión va antes que el movimiento que provoca: el orden es estable.
  return [...requestEvents(request), ...(payment ? paymentEvents(payment) : [])].sort(
    (a, b) => time(a) - time(b),
  );
}
