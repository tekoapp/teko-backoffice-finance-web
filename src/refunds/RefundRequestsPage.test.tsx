import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { approvedRequest, ID, page, refundRequest } from '../test/fixtures';
import { problem } from '../test/problem';
import { renderModule } from '../test/render';
import { API, server } from '../test/server';

const queries: URLSearchParams[] = [];
const lastQuery = () => Object.fromEntries(queries.at(-1) ?? []);
const rows = [refundRequest, { ...approvedRequest, referenceId: 'otra', amount: null }];

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterAll(() => server.close());
afterEach(() => server.resetHandlers());
beforeEach(() => {
  queries.length = 0;
  server.use(
    http.get(`${API}/refund-requests`, ({ request }) => {
      queries.push(new URL(request.url).searchParams);
      return HttpResponse.json(page(rows, { total: 45, totalPages: 3 }));
    }),
  );
});

const table = () => screen.findByRole('table', { name: 'Solicitudes de reembolso' });

describe('Lista de solicitudes', () => {
  it('muestra cada solicitud con su estado, monto y enlace al detalle', async () => {
    renderModule();

    const [link] = await screen.findAllByRole('link', { name: /19 dic 2026/ });

    expect(link).toHaveAttribute('href', `/finance/${ID}`);
    const body = await table();
    expect(within(body).getByText('Pendiente')).toBeInTheDocument();
    expect(within(body).getByText('Aprobada')).toBeInTheDocument();
    expect(within(body).getByText('Total reembolsable')).toBeInTheDocument();
  });

  it('pide la primera página ordenada por la fecha más reciente', async () => {
    renderModule();

    await screen.findByText('Pendiente');

    expect(lastQuery()).toEqual({ page: '1', size: '20', sort: '-createdAt' });
  });

  it('envía al servidor los filtros y la página de la URL', async () => {
    renderModule({ path: '/finance?status=PENDING&from=2026-12-01&to=2026-12-20&page=2' });

    await screen.findByRole('button', { name: /Desde: 1 dic 2026/ });

    await waitFor(() =>
      expect(lastQuery()).toEqual({
        status: 'PENDING',
        from: '2026-12-01',
        to: '2026-12-20',
        page: '2',
        size: '20',
        sort: '-createdAt',
      }),
    );
  });

  it('al filtrar por estado vuelve a la primera página', async () => {
    const view = renderModule({ path: '/finance?page=3' });

    await userEvent.click(await screen.findByRole('combobox', { name: 'Estado' }));
    await userEvent.click(await screen.findByRole('option', { name: 'Rechazada' }));

    await waitFor(() => expect(view.location()).toBe('/finance?status=REJECTED'));
    await waitFor(() => expect(lastQuery()).toMatchObject({ status: 'REJECTED', page: '1' }));
  });

  it('filtra por el día elegido en el calendario y permite limpiar', async () => {
    const view = renderModule({ path: '/finance?from=2026-12-10' });

    await userEvent.click(await screen.findByRole('button', { name: /Desde/ }));
    await userEvent.click(
      await screen.findByRole('button', { name: /15 de diciembre|December 15/i }),
    );

    await waitFor(() => expect(lastQuery()).toMatchObject({ from: '2026-12-15' }));
    await userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }));
    await waitFor(() => expect(view.location()).toBe('/finance'));
  });

  it('ordena en el servidor al pulsar un encabezado', async () => {
    renderModule();
    await screen.findByText('Pendiente');

    await userEvent.click(screen.getByRole('button', { name: 'Monto pedido' }));

    await waitFor(() => expect(lastQuery().sort).toMatch(/^-?amount$/));
  });

  it('pagina en el servidor', async () => {
    renderModule();
    await screen.findByText('Pendiente');

    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }));

    await waitFor(() => expect(lastQuery().page).toBe('2'));
  });

  it('avisa cuando no hay resultados', async () => {
    server.use(http.get(`${API}/refund-requests`, () => HttpResponse.json(page([]))));

    renderModule();

    expect(await screen.findByText('No hay solicitudes con esos filtros')).toBeInTheDocument();
  });

  it('muestra el error y recupera al reintentar', async () => {
    server.use(http.get(`${API}/refund-requests`, () => problem(502, 'x'), { once: true }));
    renderModule();

    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByText('Pendiente')).toBeInTheDocument();
  });

  it('explica el 403 del servidor sin ofrecer reintento', async () => {
    server.use(http.get(`${API}/refund-requests`, () => problem(403, 'Forbidden')));

    renderModule();

    expect(
      await screen.findByText('No tenés permiso para ver esta información'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument();
  });

  it('niega el acceso y no consulta sin el permiso', async () => {
    renderModule({ permissions: ['teko:payments-audit.read'] });

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(queries).toHaveLength(0);
  });

  it('se muestra en inglés', async () => {
    renderModule({ locale: 'en' });

    expect(await screen.findByRole('heading', { name: 'Refund requests' })).toBeInTheDocument();
    expect(await screen.findByText('Pending')).toBeInTheDocument();
  });
});
