import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { approvedRequest, ID, payment, PAYMENT_ID, refundRequest } from '../test/fixtures';
import { problem } from '../test/problem';
import { renderModule } from '../test/render';
import { API, server } from '../test/server';
import type { RefundRequest } from './types';

const DETAIL = `${API}/refund-requests/${ID}`;
const PATH = `/finance/${ID}`;
const REASON = 'Se verificó la falta de asistencia';
let current: RefundRequest;
const posts: { url: string; body: unknown }[] = [];
let paymentCalls = 0;

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterAll(() => server.close());
afterEach(() => server.resetHandlers());
beforeEach(() => {
  current = refundRequest;
  posts.length = 0;
  paymentCalls = 0;
  server.use(
    http.get(DETAIL, () => HttpResponse.json(current)),
    http.get(`${API}/payments/${PAYMENT_ID}`, () => {
      paymentCalls += 1;
      return HttpResponse.json(payment);
    }),
    http.post(`${DETAIL}/:decision`, async ({ request, params }) => {
      posts.push({ url: String(params.decision), body: await request.json() });
      await delay(30);
      current = { ...approvedRequest };
      return HttpResponse.json(current);
    }),
  );
});

const region = (name: string) => screen.findByRole('region', { name });

async function openDialog(action: 'Aprobar' | 'Rechazar') {
  await userEvent.click(await screen.findByRole('button', { name: action }));
  return screen.findByRole('dialog');
}

const write = (dialog: HTMLElement, text: string) =>
  userEvent.type(within(dialog).getByLabelText('Motivo de la decisión'), text);

describe('Detalle de la solicitud', () => {
  it('muestra la solicitud con su monto reembolsable y el historial', async () => {
    renderModule({ path: PATH });

    const request = await region('Solicitud');

    expect(within(request).getByText('Monto reembolsable')).toBeInTheDocument();
    expect(within(request).getAllByText(/120\.000/)).toHaveLength(2);
    expect(within(request).getByText('Ana Benítez')).toBeInTheDocument();
    expect(within(await region('Historial')).getByText('Reembolso solicitado')).toBeInTheDocument();
  });

  it('no muestra ni pide el pago sin el permiso de auditoría', async () => {
    renderModule({ path: PATH });

    await region('Solicitud');

    expect(screen.queryByRole('region', { name: 'Pago' })).not.toBeInTheDocument();
    expect(paymentCalls).toBe(0);
  });

  it('muestra el pago y suma sus hechos al historial con el permiso de auditoría', async () => {
    renderModule({
      path: PATH,
      permissions: ['teko:payments-refund.manage', 'teko:payments-audit.read'],
    });

    const block = await region('Pago');

    expect(await within(block).findByText('ana@example.test')).toBeInTheDocument();
    expect(await screen.findByText('Pago acreditado')).toBeInTheDocument();
    expect(within(block).getByText('Tarjeta de crédito')).toBeInTheDocument();
    expect(within(block).getByText('Completado')).toBeInTheDocument();
  });

  it('muestra tal cual un estado de pago que todavía no tiene traducción', async () => {
    current = { ...refundRequest, paymentStatus: 'ON_HOLD' };

    renderModule({ path: PATH });

    expect(await screen.findByText('ON_HOLD')).toBeInTheDocument();
  });

  it('un fallo del pago no tapa la solicitud', async () => {
    server.use(http.get(`${API}/payments/${PAYMENT_ID}`, () => problem(502, 'x')));

    renderModule({
      path: PATH,
      permissions: ['teko:payments-refund.manage', 'teko:payments-audit.read'],
    });

    expect(await screen.findByText('No se pudo cargar el pago.')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Solicitud' })).toBeInTheDocument();
  });

  it('avisa cuando la solicitud no existe', async () => {
    server.use(http.get(DETAIL, () => problem(404, 'No existe')));

    renderModule({ path: PATH });

    expect(await screen.findByText('No encontramos esa solicitud')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Volver a la lista' })).toHaveAttribute(
      'href',
      '/finance',
    );
  });

  it('explica el 403 del servidor', async () => {
    server.use(http.get(DETAIL, () => problem(403, 'Forbidden')));

    renderModule({ path: PATH });

    expect(
      await screen.findByText('No tenés permiso para ver esta información'),
    ).toBeInTheDocument();
  });

  it('muestra el error con reintento y recupera', async () => {
    server.use(http.get(DETAIL, () => problem(502, 'x'), { once: true }));
    renderModule({ path: PATH });

    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }));

    expect(await region('Solicitud')).toBeInTheDocument();
  });

  it('no ofrece decidir una solicitud ya decidida', async () => {
    current = approvedRequest;

    renderModule({ path: PATH });
    await region('Solicitud');

    expect(screen.queryByRole('button', { name: 'Aprobar' })).not.toBeInTheDocument();
    expect(screen.getByText('TRX-REF-9')).toBeInTheDocument();
  });

  it('no ofrece decidir mientras el reembolso está en proceso', async () => {
    current = { ...refundRequest, processingAt: '2026-12-21T00:00:00.000Z' };

    renderModule({ path: PATH });

    expect(
      await screen.findByText('Hay un reembolso en proceso para esta solicitud.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Aprobar' })).not.toBeInTheDocument();
  });
});

describe('Aprobar y rechazar', () => {
  it('exige un motivo de al menos 10 caracteres, sin contar espacios de los extremos', async () => {
    renderModule({ path: PATH });
    const dialog = await openDialog('Aprobar');

    await write(dialog, '   corto    ');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Confirmar aprobación' }));

    expect(within(dialog).getByLabelText('Motivo de la decisión')).toBeInvalid();
    expect(posts).toEqual([]);
  });

  it('aprueba con el motivo y actualiza el estado', async () => {
    renderModule({ path: PATH });
    const dialog = await openDialog('Aprobar');

    await write(dialog, `  ${REASON}  `);
    await userEvent.click(within(dialog).getByRole('button', { name: 'Confirmar aprobación' }));

    expect(await screen.findByText('La decisión quedó registrada.')).toBeInTheDocument();
    expect(posts).toEqual([{ url: 'approve', body: { decisionReason: REASON } }]);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Aprobar' })).not.toBeInTheDocument();
  });

  it('rechaza por su propia ruta', async () => {
    renderModule({ path: PATH });
    const dialog = await openDialog('Rechazar');

    await write(dialog, REASON);
    await userEvent.click(within(dialog).getByRole('button', { name: 'Confirmar rechazo' }));

    expect(await screen.findByText('La decisión quedó registrada.')).toBeInTheDocument();
    expect(posts.map((post) => post.url)).toEqual(['reject']);
  });

  it('un doble clic envía la decisión una sola vez', async () => {
    renderModule({ path: PATH });
    const dialog = await openDialog('Aprobar');
    await write(dialog, REASON);

    await userEvent.dblClick(within(dialog).getByRole('button', { name: /Confirmar aprobación/ }));

    await screen.findByText('La decisión quedó registrada.');
    expect(posts).toHaveLength(1);
  });

  it('ante un 409 cierra el diálogo, muestra el mensaje del backend y refresca', async () => {
    server.use(
      http.post(`${DETAIL}/approve`, () => {
        current = approvedRequest;
        return problem(409, 'La solicitud ya fue decidida');
      }),
    );
    renderModule({ path: PATH });
    const dialog = await openDialog('Aprobar');

    await write(dialog, REASON);
    await userEvent.click(within(dialog).getByRole('button', { name: 'Confirmar aprobación' }));

    expect(await screen.findByText('La solicitud ya fue decidida')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Aprobar' })).not.toBeInTheDocument(),
    );
  });

  it.each([
    [400, 'El monto supera lo reembolsable', 'El monto supera lo reembolsable'],
    [502, 'detalle interno', 'No se pudo registrar la decisión. Volvé a intentar.'],
  ])(
    'ante un %i mantiene el diálogo con el aviso y permite reintentar',
    async (status, detail, text) => {
      server.use(http.post(`${DETAIL}/approve`, () => problem(status, detail), { once: true }));
      renderModule({ path: PATH });
      const dialog = await openDialog('Aprobar');
      await write(dialog, REASON);
      const confirm = within(dialog).getByRole('button', { name: 'Confirmar aprobación' });

      await userEvent.click(confirm);
      expect(await within(dialog).findByText(text)).toBeInTheDocument();
      await userEvent.click(confirm);

      expect(await screen.findByText('La decisión quedó registrada.')).toBeInTheDocument();
    },
  );

  it('cancelar cierra el diálogo sin enviar', async () => {
    renderModule({ path: PATH });
    const dialog = await openDialog('Rechazar');

    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(posts).toEqual([]);
  });
});
