import { RequirePermission } from '@konnectere/auth-web';
import { ProblemError } from '@konnectere/contracts';
import {
  createDataTableColumns,
  DataTable,
  ErrorState,
  PageHeader,
  useI18n,
  useT,
  type DataTableColumn,
} from '@konnectere/ui';
import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { financeMessages } from '../i18n/messages';
import { PAGE_PERMISSION } from '../permissions';
import { useRefundRequests } from './api';
import { INSTANT } from './dates';
import { ListFilters } from './ListFilters';
import {
  DEFAULT_SORT,
  PAGE_SIZES,
  parseListParams,
  SORT_FIELDS,
  toSearchParams,
  type ListParams,
} from './list-params';
import { StatusBadge } from './StatusBadge';
import type { RefundRequest } from './types';
import { useMoney } from './use-money';

const column = createDataTableColumns<RefundRequest>();

function useColumns(): DataTableColumn<RefundRequest>[] {
  const t = useT(financeMessages.ns);
  const { formatDate } = useI18n();
  const money = useMoney();

  return useMemo(
    () =>
      column.columns([
        column.accessor('createdAt', {
          header: t('field.createdAt'),
          cell: ({ row }) => (
            <Link
              className="font-medium text-primary underline"
              to={`/finance/${row.original.referenceId}`}
            >
              {formatDate(row.original.createdAt, INSTANT)}
            </Link>
          ),
        }),
        column.display({
          id: 'requestedBy',
          header: t('field.requestedBy'),
          enableSorting: false,
          cell: ({ row }) =>
            `${row.original.requestedBy.firstName} ${row.original.requestedBy.lastName}`,
        }),
        column.accessor('amount', {
          header: t('field.amount'),
          cell: ({ row }) =>
            row.original.amount === null
              ? t('amount.full')
              : money(row.original.amount, row.original.currencyCode),
        }),
        column.accessor('status', {
          header: t('field.status'),
          cell: ({ row }) => <StatusBadge status={row.original.status} />,
        }),
        column.accessor('decidedAt', {
          header: t('field.decidedAt'),
          cell: ({ row }) =>
            row.original.decidedAt ? formatDate(row.original.decidedAt, INSTANT) : '—',
        }),
      ]),
    [t, formatDate, money],
  );
}

function Content() {
  const t = useT(financeMessages.ns);
  const columns = useColumns();
  const [search, setSearch] = useSearchParams();
  const params = parseListParams(search);
  const query = useRefundRequests(params);
  const update = (patch: Partial<ListParams>) =>
    setSearch(toSearchParams({ ...params, ...patch }), { replace: true });
  const forbidden = query.error instanceof ProblemError && query.error.status === 403;
  const listError = query.isError ? { error: t('state.listError') } : {};

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t('page.title')} description={t('page.description')} />
      <ListFilters filters={params} onChange={(filters) => update({ ...filters, page: 1 })} />
      {forbidden ? (
        <ErrorState title={t('state.forbidden')} description={t('state.forbiddenHint')} />
      ) : (
        <DataTable
          aria-label={t('page.title')}
          columns={columns}
          data={query.data?.data ?? []}
          getRowId={(row) => row.referenceId}
          loading={query.isFetching && !query.data}
          {...listError}
          onRetry={() => void query.refetch()}
          emptyTitle={t('list.empty')}
          manualSorting
          sorting={[{ id: params.sort.field, desc: params.sort.desc }]}
          onSortingChange={(updater) => {
            const current = [{ id: params.sort.field, desc: params.sort.desc }];
            const [next] = typeof updater === 'function' ? updater(current) : updater;
            const field = SORT_FIELDS.find((candidate) => candidate === next?.id);
            update({ sort: field ? { field, desc: next?.desc ?? false } : DEFAULT_SORT, page: 1 });
          }}
          manualPagination
          rowCount={query.data?.total ?? 0}
          pageSizeOptions={PAGE_SIZES}
          pagination={{ pageIndex: params.page - 1, pageSize: params.size }}
          onPaginationChange={(updater) => {
            const current = { pageIndex: params.page - 1, pageSize: params.size };
            const next = typeof updater === 'function' ? updater(current) : updater;
            // Al cambiar el tamaño se vuelve a la primera página.
            update({
              size: next.pageSize,
              page: next.pageSize === params.size ? next.pageIndex + 1 : 1,
            });
          }}
        />
      )}
    </div>
  );
}

/** Lista de solicitudes de reembolso con filtros, orden y paginación del servidor. */
export function RefundRequestsPage() {
  return (
    <RequirePermission permission={PAGE_PERMISSION}>
      <Content />
    </RequirePermission>
  );
}
