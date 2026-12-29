import { expect, expectA11y, mockJson, test } from '@konnectere/e2e-kit';
import type { Page } from '@playwright/test';

const API = '**/api/finance/v1';
const ID = '6f1f7a52-9d3b-4f6e-9a55-1d6f0f0a1111';
const PAYMENT_ID = '2b7c9c0e-4a43-4d0f-8f0e-7a1c2d3e2222';
const REASON = 'Se verificó la falta de asistencia';

const pending = {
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

const approved = {
  ...pending,
  status: 'APPROVED',
  decisionReason: REASON,
  decidedAt: '2026-12-21T15:00:00.000Z',
  decidedBy: 'staff-42',
};

const listUrl = new RegExp(String.raw`/api/finance/v1/refund-requests(\?.*)?$`);

async function mockList(page: Page) {
  await mockJson(page, 'GET', listUrl, {
    body: { data: [pending], total: 1, page: 1, pageSize: 20, totalPages: 1 },
  });
}

test.describe('con permiso de reembolsos', () => {
  test.use({
    sessionMock: 'route',
    sessionPermissions: ['teko:payments-refund.manage'],
    failOnProblems: true,
  });

  test('filtra la lista, abre el detalle y aprueba con motivo', async ({ page }) => {
    const bodies: unknown[] = [];
    let current: typeof pending | typeof approved = pending;
    await mockList(page);
    await mockJson(page, 'GET', `${API}/refund-requests/${ID}`, () => ({ body: current }));
    await mockJson(page, 'POST', `${API}/refund-requests/${ID}/approve`, (route) => {
      bodies.push(route.request().postDataJSON());
      current = approved;
      return { body: current };
    });

    await page.goto('/finance');
    await expectA11y(page);
    const filtered = page.waitForRequest((request) => request.url().includes('status=PENDING'));
    await page.getByRole('combobox', { name: 'Estado' }).click();
    await page.getByRole('option', { name: 'Pendiente' }).click();
    await filtered;
    await page.getByRole('link', { name: /19 dic 2026/ }).click();

    await expect(page.getByRole('region', { name: 'Solicitud' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Pago' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Aprobar' }).click();
    const dialog = page.getByRole('dialog', { name: 'Aprobar el reembolso' });
    await dialog.getByLabel('Motivo de la decisión').fill(REASON);
    await dialog.getByRole('button', { name: 'Confirmar aprobación' }).dblclick();

    await expect(page.getByText('La decisión quedó registrada.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Aprobar' })).toHaveCount(0);
    expect(bodies).toEqual([{ decisionReason: REASON }]);
    await expectA11y(page);
  });
});

test.describe('ante una decisión ya tomada', () => {
  test.use({ sessionMock: 'route', sessionPermissions: ['teko:payments-refund.manage'] });

  test('muestra el mensaje del conflicto', async ({ page }) => {
    let current: typeof pending | typeof approved = pending;
    await mockJson(page, 'GET', `${API}/refund-requests/${ID}`, () => ({ body: current }));
    await mockJson(page, 'POST', `${API}/refund-requests/${ID}/reject`, () => {
      current = approved;
      return {
        status: 409,
        body: {
          type: 'about:blank',
          title: 'Conflict',
          status: 409,
          detail: 'La solicitud ya fue decidida',
        },
      };
    });

    await page.goto(`/finance/${ID}`);
    await page.getByRole('button', { name: 'Rechazar' }).click();
    await page.getByLabel('Motivo de la decisión').fill(REASON);
    await page.getByRole('button', { name: 'Confirmar rechazo' }).click();

    await expect(page.getByRole('alert')).toHaveText('La solicitud ya fue decidida');
    await expect(page.getByRole('button', { name: 'Rechazar' })).toHaveCount(0);
  });
});

test.describe('sin permiso de reembolsos', () => {
  test.use({ sessionMock: 'route', sessionPermissions: ['teko:dashboard.read'] });

  test('niega la lista y el detalle por URL directa', async ({ page }) => {
    for (const path of ['/finance', `/finance/${ID}`]) {
      await page.goto(path);

      await expect(page.getByRole('alert')).toBeVisible();
      await expect(page.getByRole('heading', { name: /reembolso/i })).toHaveCount(0);
    }
  });
});
