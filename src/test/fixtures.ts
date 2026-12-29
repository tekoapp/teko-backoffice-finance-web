import type { Payment, RefundRequest, RefundRequestPage } from '../refunds/types';

export const ID = '6f1f7a52-9d3b-4f6e-9a55-1d6f0f0a1111';
export const PAYMENT_ID = '2b7c9c0e-4a43-4d0f-8f0e-7a1c2d3e2222';

export const refundRequest: RefundRequest = {
  referenceId: ID,
  paymentReferenceId: PAYMENT_ID,
  amount: 50_000,
  currencyCode: 'PYG',
  reason: 'El profesional no llegó al domicilio',
  status: 'PENDING',
  decisionReason: null,
  decidedAt: null,
  createdAt: '2026-12-20T02:30:00.000Z',
  requestedBy: { referenceId: 'u-1', firstName: 'Ana', lastName: 'Benítez' },
  decidedBy: null,
  refundTransactionRef: null,
  processingAt: null,
  paymentStatus: 'COMPLETED',
  paymentTotalAmount: 120_000,
  refundableAmount: 120_000,
};

export const approvedRequest: RefundRequest = {
  ...refundRequest,
  status: 'APPROVED',
  decisionReason: 'Se verificó la falta de asistencia',
  decidedAt: '2026-12-21T15:00:00.000Z',
  decidedBy: 'staff-42',
  refundTransactionRef: 'TRX-REF-9',
};

export const payment: Payment = {
  referenceId: PAYMENT_ID,
  serviceReferenceId: 's-1',
  payer: { referenceId: 'u-1', firstName: 'Ana', lastName: 'Benítez', email: 'ana@example.test' },
  professional: null,
  status: 'COMPLETED',
  amount: 100_000,
  fee: 5_000,
  platformFee: 10_000,
  tax: 5_000,
  totalAmount: 120_000,
  currencyCode: 'PYG',
  refundedAmount: 0,
  refundableAmount: 120_000,
  paymentMethod: 'CREDIT_CARD',
  paymentProvider: 'BANCARD',
  gatewayProvider: null,
  transactionId: 'TRX-1',
  description: null,
  failureReason: null,
  createdAt: '2026-12-18T14:00:00.000Z',
  paidAt: '2026-12-18T14:05:00.000Z',
  processedAt: null,
  failedAt: null,
  refunds: [],
};

export const page = (
  data: RefundRequest[],
  extra: Partial<RefundRequestPage> = {},
): RefundRequestPage => ({
  data,
  total: data.length,
  page: 1,
  pageSize: 20,
  totalPages: 1,
  ...extra,
});
