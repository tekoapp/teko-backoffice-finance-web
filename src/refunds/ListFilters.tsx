import {
  Button,
  DatePicker,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  useI18n,
  useT,
} from '@konnectere/ui';
import { financeMessages } from '../i18n/messages';
import { toDate, toDay } from './dates';
import type { ListParams } from './list-params';
import { REFUND_STATUSES } from './types';

const ALL = 'ALL';

type Filters = Pick<ListParams, 'status' | 'from' | 'to'>;

function DayFilter({
  label,
  value,
  disabled,
  onChange,
}: {
  label: string;
  value: string | undefined;
  disabled: { before: Date } | { after: Date } | undefined;
  onChange: (day: string | undefined) => void;
}) {
  const { formatDate } = useI18n();
  return (
    <DatePicker
      className="w-52"
      // El rótulo va dentro del botón para que el nombre accesible incluya la fecha elegida.
      placeholder={label}
      formatDate={(date) => `${label}: ${formatDate(date, { dateStyle: 'medium' })}`}
      {...(value ? { value: toDate(value) } : {})}
      {...(disabled ? { calendarProps: { disabled } } : {})}
      onChange={(date) => onChange(date ? toDay(date) : undefined)}
    />
  );
}

export function ListFilters({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (next: Filters) => void;
}) {
  const t = useT(financeMessages.ns);
  const { status, from, to } = filters;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select
        value={status ?? ALL}
        onValueChange={(value) =>
          onChange({ from, to, status: REFUND_STATUSES.find((item) => item === value) })
        }
      >
        <SelectTrigger className="w-48" aria-label={t('filter.status')}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{t('filter.allStatuses')}</SelectItem>
          {REFUND_STATUSES.map((item) => (
            <SelectItem key={item} value={item}>
              {t(`status.${item}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <DayFilter
        label={t('filter.from')}
        value={from}
        disabled={to ? { after: toDate(to) } : undefined}
        onChange={(day) => onChange({ status, to, from: day })}
      />
      <DayFilter
        label={t('filter.to')}
        value={to}
        disabled={from ? { before: toDate(from) } : undefined}
        onChange={(day) => onChange({ status, from, to: day })}
      />
      {(status ?? from ?? to) && (
        <Button
          variant="ghost"
          onClick={() => onChange({ status: undefined, from: undefined, to: undefined })}
        >
          {t('filter.clear')}
        </Button>
      )}
    </div>
  );
}
