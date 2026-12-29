# Solicitudes de reembolso

Rutas `/finance` (lista) y `/finance/:referenceId` (detalle), permiso `teko:payments-refund.manage`. Consume
`/api/finance/v1` según `openapi/finance.openapi.json` del core-bff.

## Lista

- Filtros por estado y rango de fechas (`from`/`to`, día `YYYY-MM-DD`), orden (`createdAt`, `decidedAt`, `amount`,
  `status`) y paginación (10, 20 o 50) resueltos en el servidor.
- El estado de la lista vive en la URL, así que se conserva al recargar o compartir el enlace.

## Detalle

- El bloque del pago requiere `teko:payments-audit.read`: sin él no se muestra ni se pide.
- El core no guarda un historial: se arma con las fechas de la solicitud y, si se puede ver, del pago y sus
  reembolsos. La cancelación no tiene fecha registrada y va al final.
- Aprobar y rechazar piden un motivo de 10 a 1000 caracteres (sin contar espacios de los extremos).
- Mientras la pasarela procesa una aprobación (`processingAt`) no se ofrecen acciones.
- Un 409 cierra el diálogo, muestra el mensaje del backend y recarga. Otros errores dejan el diálogo abierto; ante un
  5xx no se muestra el detalle.
- El doble clic no envía dos decisiones.

Las fechas usan `Etc/GMT+3`. Quien decidió se muestra con el identificador que envía el core.
