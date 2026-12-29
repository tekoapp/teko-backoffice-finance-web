# Informe de pruebas: teko-backoffice-finance-web (Solicitudes de reembolso)

| Dato          | Valor                                                      |
| ------------- | ---------------------------------------------------------- |
| Fecha         | 2026-12-29                                                 |
| Rama / commit | feat/refund-requests / 0cd0e98                             |
| Entorno       | Windows 11, local, Node 24.24.0, pnpm 12.29.0, sin Docker  |
| Comandos      | `pnpm test`, `pnpm e2e` y el resto de la puerta de calidad |
| Ejecutor      | agente implementador                                       |

## Puerta de calidad

lint (0 advertencias), typecheck, format:check, build, build:remote, check:size (15,59 KB gzip de 50) y
verify:forbidden en verde.

## Unitarias y de componentes (Vitest + MSW)

Totales: 47 pasaron, 0 fallaron, de 47 (6 archivos; líneas 98%, ramas 85%).

## E2E (Playwright, módulo montado en harness, API y sesión simuladas)

| Caso                                                                       | Resultado |
| -------------------------------------------------------------------------- | --------- |
| Filtrar, abrir el detalle y aprobar con motivo (doble clic: un solo envío) | pasó      |
| Rechazar una solicitud ya decidida: mensaje del conflicto                  | pasó      |
| Sin permiso: lista y detalle denegados por URL directa                     | pasó      |

## Defectos

Ninguno abierto.

## Observaciones

- No se probó contra el core-bff real: queda para el e2e cruzado.
- La a11y es la red mínima del kit (sin axe).
- `build:remote` avisa que el plugin de Module Federation fuerza la resolución tras 10 s sin actividad. En una
  corrida quedó colgado y hubo que cortarlo; en las siguientes terminó bien (40 a 60 s).

## Veredicto

APROBADO CON OBSERVACIONES.
