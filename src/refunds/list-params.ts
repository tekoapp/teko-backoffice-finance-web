import { REFUND_STATUSES, type RefundStatus } from './types';

export const SORT_FIELDS = ['createdAt', 'decidedAt', 'amount', 'status'] as const;
export type SortField = (typeof SORT_FIELDS)[number];
export const PAGE_SIZES = [10, 20, 50];
const DEFAULT_PAGE_SIZE = 20;
export const DEFAULT_SORT: ListSort = { field: 'createdAt', desc: true };
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export interface ListSort {
  field: SortField;
  desc: boolean;
}

/** Filtros, orden y página de la lista: viven en la URL para conservarse al volver del detalle. */
export interface ListParams {
  status: RefundStatus | undefined;
  from: string | undefined;
  to: string | undefined;
  page: number;
  size: number;
  sort: ListSort;
}

function parseSort(value: string | null): ListSort {
  const desc = value?.startsWith('-') ?? false;
  const field = SORT_FIELDS.find((candidate) => candidate === value?.replace(/^-/, ''));
  return field ? { field, desc } : DEFAULT_SORT;
}

export const formatSort = ({ field, desc }: ListSort): string => `${desc ? '-' : ''}${field}`;

const day = (value: string | null): string | undefined =>
  value && DAY.test(value) ? value : undefined;

export function parseListParams(search: URLSearchParams): ListParams {
  const page = Number(search.get('page'));
  const size = Number(search.get('size'));
  return {
    status: REFUND_STATUSES.find((status) => status === search.get('status')),
    from: day(search.get('from')),
    to: day(search.get('to')),
    page: Number.isInteger(page) && page > 0 ? page : 1,
    size: PAGE_SIZES.includes(size) ? size : DEFAULT_PAGE_SIZE,
    sort: parseSort(search.get('sort')),
  };
}

/** Solo se escribe lo que difiere del valor por defecto. */
export function toSearchParams(params: ListParams): URLSearchParams {
  const search = new URLSearchParams();
  if (params.status) search.set('status', params.status);
  if (params.from) search.set('from', params.from);
  if (params.to) search.set('to', params.to);
  if (params.page > 1) search.set('page', String(params.page));
  if (params.size !== DEFAULT_PAGE_SIZE) search.set('size', String(params.size));
  const sort = formatSort(params.sort);
  if (sort !== formatSort(DEFAULT_SORT)) search.set('sort', sort);
  return search;
}
