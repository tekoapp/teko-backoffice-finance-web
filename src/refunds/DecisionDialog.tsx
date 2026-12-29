import { ProblemError } from '@konnectere/contracts';
import {
  Alert,
  AlertDescription,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Label,
  Textarea,
  useT,
} from '@konnectere/ui';
import { useId, useRef, useState, type FormEvent } from 'react';
import { financeMessages } from '../i18n/messages';
import { useDecision } from './api';
import type { Decision, RefundRequest } from './types';
import { useMoney } from './use-money';

export const REASON_MIN = 10;
export const REASON_MAX = 1000;

export type DecisionOutcome = { kind: 'done' } | { kind: 'conflict'; message: string | undefined };

/** Muestra el mensaje del backend para errores del pedido; ante un 5xx, uno genérico. */
function DecisionError({ error }: { error: unknown }) {
  const t = useT(financeMessages.ns);
  const detail =
    error instanceof ProblemError && error.status < 500 ? error.problem.detail : undefined;
  return (
    <Alert variant="destructive">
      <AlertDescription>{detail ?? t('decision.error')}</AlertDescription>
    </Alert>
  );
}

function ReasonField({
  value,
  invalid,
  onChange,
}: {
  value: string;
  invalid: boolean;
  onChange: (value: string) => void;
}) {
  const t = useT(financeMessages.ns);
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={`${id}-reason`}>{t('decision.reason')}</Label>
      <Textarea
        id={`${id}-reason`}
        value={value}
        maxLength={REASON_MAX}
        required
        invalid={invalid}
        aria-invalid={invalid}
        aria-describedby={`${id}-hint`}
        onChange={(event) => onChange(event.target.value)}
      />
      <p
        id={`${id}-hint`}
        className={invalid ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'}
      >
        {t('decision.reasonHint', { min: REASON_MIN, max: REASON_MAX })}
      </p>
    </div>
  );
}

export function DecisionDialog({
  decision,
  request,
  onClose,
}: {
  decision: Decision;
  request: RefundRequest;
  onClose: (outcome?: DecisionOutcome) => void;
}) {
  const t = useT(financeMessages.ns);
  const money = useMoney();
  const [reason, setReason] = useState('');
  const [invalid, setInvalid] = useState(false);
  const mutation = useDecision(request);
  // El estado de la mutación llega en el render siguiente: el candado frena el doble clic.
  const sending = useRef(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (sending.current) return;
    const decisionReason = reason.trim();
    if (decisionReason.length < REASON_MIN || decisionReason.length > REASON_MAX) {
      setInvalid(true);
      return;
    }
    sending.current = true;
    mutation.mutate(
      { decision, decisionReason },
      {
        onSuccess: () => onClose({ kind: 'done' }),
        onError: (error) => {
          sending.current = false;
          if (error instanceof ProblemError && error.status === 409) {
            onClose({ kind: 'conflict', message: error.problem.detail });
          }
        },
      },
    );
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !sending.current && onClose()}>
      <DialogContent>
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{t(`${decision}.title`)}</DialogTitle>
            <DialogDescription>
              {t(`${decision}.description`, {
                amount: money(request.amount ?? request.refundableAmount, request.currencyCode),
              })}
            </DialogDescription>
          </DialogHeader>
          <ReasonField
            value={reason}
            invalid={invalid}
            onChange={(value) => {
              setReason(value);
              setInvalid(false);
            }}
          />
          {mutation.isError && <DecisionError error={mutation.error} />}
          <DialogFooter>
            <Button variant="outline" disabled={mutation.isPending} onClick={() => onClose()}>
              {t('decision.cancel')}
            </Button>
            <Button
              type="submit"
              variant={decision === 'reject' ? 'destructive' : 'default'}
              loading={mutation.isPending}
            >
              {t(`${decision}.confirm`)}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
