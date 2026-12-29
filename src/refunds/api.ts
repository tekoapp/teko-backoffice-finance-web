import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getHttpClient } from '../api/client';
import { formatSort, type ListParams } from './list-params';
import type { Decision, Payment, RefundRequest, RefundRequestPage } from './types';

const LIST_KEY = ['finance', 'refund-requests', 'list'] as const;
const detailKey = (id: string) => ['finance', 'refund-requests', 'detail', id] as const;
const paymentKey = (id: string) => ['finance', 'payments', id] as const;
const requestPath = (id: string) => `/refund-requests/${encodeURIComponent(id)}`;

// Sin reintento automático: cada estado de error ofrece reintentar y un 403/404 no cambia al repetir.
export function useRefundRequests({ sort, ...filters }: ListParams) {
  const query = { ...filters, sort: formatSort(sort) };
  return useQuery({
    queryKey: [...LIST_KEY, query],
    queryFn: ({ signal }) =>
      getHttpClient().get<RefundRequestPage>('/refund-requests', { query, signal }),
    placeholderData: keepPreviousData,
    retry: false,
  });
}

export function useRefundRequest(id: string) {
  return useQuery({
    queryKey: detailKey(id),
    queryFn: ({ signal }) => getHttpClient().get<RefundRequest>(requestPath(id), { signal }),
    retry: false,
  });
}

export function usePayment(id: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: paymentKey(id ?? ''),
    queryFn: ({ signal }) =>
      getHttpClient().get<Payment>(`/payments/${encodeURIComponent(id ?? '')}`, { signal }),
    enabled: enabled && Boolean(id),
    retry: false,
  });
}

export interface DecisionInput {
  decision: Decision;
  decisionReason: string;
}

export function useDecision(request: RefundRequest) {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: ({ decision, decisionReason }: DecisionInput) =>
      getHttpClient().post<RefundRequest>(`${requestPath(request.referenceId)}/${decision}`, {
        decisionReason,
      }),
    onSuccess: (updated) => cache.setQueryData(detailKey(request.referenceId), updated),
    // También ante error: un 409 o un fallo de la pasarela dejan la solicitud en otro estado.
    onSettled: () =>
      Promise.all([
        cache.invalidateQueries({ queryKey: detailKey(request.referenceId) }),
        cache.invalidateQueries({ queryKey: LIST_KEY }),
        cache.invalidateQueries({ queryKey: paymentKey(request.paymentReferenceId) }),
      ]),
  });
}
