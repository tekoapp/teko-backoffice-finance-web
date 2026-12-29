/** Formas de `openapi/finance.openapi.json` del core-bff. */
export const REFUND_STATUSES = ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'] as const;
export type RefundStatus = (typeof REFUND_STATUSES)[number];

export interface Person {
  referenceId: string;
  firstName: string;
  lastName: string;
}

export interface RefundRequest {
  referenceId: string;
  paymentReferenceId: string;
  /** `null`: se pidió el total reembolsable. */
  amount: number | null;
  currencyCode: string;
  reason: string;
  status: RefundStatus;
  decisionReason: string | null;
  decidedAt: string | null;
  createdAt: string;
  requestedBy: Person;
  decidedBy: string | null;
  refundTransactionRef: string | null;
  /** Con valor mientras la pasarela procesa una aprobación. */
  processingAt: string | null;
  paymentStatus: string;
  paymentTotalAmount: number;
  refundableAmount: number;
}

export interface RefundRequestPage {
  data: RefundRequest[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PaymentRefund {
  transactionId: string;
  amount: number;
  status: string;
  method: string | null;
  manualReason: string | null;
  refundReason: string | null;
  createdAt: string;
  processedAt: string | null;
  failureReason: string | null;
  confirmedBy: string | null;
  confirmedAt: string | null;
  confirmationNote: string | null;
}

export interface Payment {
  referenceId: string;
  serviceReferenceId: string;
  payer: Person & { email: string };
  professional: Person | null;
  status: string;
  amount: number;
  fee: number;
  platformFee: number;
  tax: number;
  totalAmount: number;
  currencyCode: string;
  refundedAmount: number;
  refundableAmount: number;
  paymentMethod: string;
  paymentProvider: string;
  gatewayProvider: string | null;
  transactionId: string;
  description: string | null;
  failureReason: string | null;
  createdAt: string;
  paidAt: string | null;
  processedAt: string | null;
  failedAt: string | null;
  refunds: PaymentRefund[];
}

export type Decision = 'approve' | 'reject';
