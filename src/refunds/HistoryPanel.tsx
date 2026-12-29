import { useI18n, useT } from '@konnectere/ui';
import { financeMessages } from '../i18n/messages';
import { INSTANT } from './dates';
import { Panel } from './Fields';
import type { HistoryEvent } from './history';
import { useMoney } from './use-money';

export function HistoryPanel({ events, currency }: { events: HistoryEvent[]; currency: string }) {
  const t = useT(financeMessages.ns);
  const { formatDate } = useI18n();
  const money = useMoney();

  return (
    <Panel title={t('section.history')}>
      <ol className="flex flex-col gap-3 border-l pl-4 text-sm">
        {events.map((event) => (
          <li key={event.id}>
            <p className="font-medium">
              {t(`history.${event.kind}`)}
              {event.amount !== undefined && `: ${money(event.amount, currency)}`}
            </p>
            <p className="text-muted-foreground">
              {event.at ? formatDate(event.at, INSTANT) : t('history.noDate')}
              {event.actor && ` · ${event.actor}`}
            </p>
            {event.note && <p className="break-words">{event.note}</p>}
          </li>
        ))}
      </ol>
    </Panel>
  );
}
