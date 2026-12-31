# Informe de pruebas: buscador global, sinónimos

| Dato          | Valor                                         |
| ------------- | --------------------------------------------- |
| Fecha         | 2026-12-31                                    |
| Rama / commit | feature/command-palette sobre 8ec9c6d         |
| Entorno       | Windows 11, local, Node 22.16.0, pnpm 12.29.0 |
| Comando       | `vitest run --maxWorkers=2`                   |
| Ejecutor      | ejecución local automatizada                  |

## Unitarias

Casos nuevos: los sinónimos apuntan a entradas del menú.

| Archivo                                      | Casos | Pasaron | Fallaron |
| -------------------------------------------- | ----- | ------- | -------- |
| scripts/has-release-tag.test.mjs             | 4     | 4       | 0        |
| src/module.test.tsx                          | 7     | 7       | 0        |
| src/palette.test.ts                          | 1     | 1       | 0        |
| src/refunds/RefundRequestDetailPage.test.tsx | 18    | 18      | 0        |
| src/refunds/RefundRequestsPage.test.tsx      | 12    | 12      | 0        |
| src/refunds/history.test.ts                  | 4     | 4       | 0        |
| src/refunds/list-params.test.ts              | 2     | 2       | 0        |

Totales: 48 pasaron, 0 fallaron, 0 omitidos, de 48 (7 archivos).

Lint, typecheck, build y `verify:forbidden` en verde.

## Veredicto

APROBADO.
