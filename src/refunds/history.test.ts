import { describe, expect, it } from 'vitest';
import { approvedRequest, payment, refundRequest } from '../test/fixtures';
import { buildHistory } from './history';

const kinds = (...args: Parameters<typeof buildHistory>) =>
  buildHistory(...args).map((e) => e.kind);

describe('buildHistory', () => {
  it('ordena por fecha los hechos del pago y de la solicitud', () => {
    // Arrange
    const refunded = {
      ...payment,
      refunds: [
        {
          transactionId: 't-1',
          amount: 50_000,
          status: 'COMPLETED',
          method: 'MANUAL',
          manualReason: null,
          refundReason: null,
          createdAt: '2026-12-21T15:00:00.000Z',
          processedAt: null,
          failureReason: null,
          confirmedBy: 'staff-7',
          confirmedAt: '2026-12-22T10:00:00.000Z',
          confirmationNote: 'Transferencia hecha',
        },
      ],
    };

    // Act / Assert
    expect(kinds(approvedRequest, refunded)).toEqual([
      'paymentCreated',
      'paymentPaid',
      'requested',
      'approved',
      'refund',
      'refundConfirmed',
    ]);
  });

  it('arma el historial solo con la solicitud cuando el pago no se puede ver', () => {
    expect(kinds(approvedRequest)).toEqual(['requested', 'approved']);
  });

  it('deja al final la cancelación, que no tiene fecha', () => {
    expect(kinds({ ...refundRequest, status: 'CANCELLED' }, payment).at(-1)).toBe('cancelled');
  });

  it('marca el reembolso en proceso de una solicitud pendiente', () => {
    expect(kinds({ ...refundRequest, processingAt: '2026-12-21T00:00:00.000Z' })).toEqual([
      'requested',
      'processing',
    ]);
  });
});
