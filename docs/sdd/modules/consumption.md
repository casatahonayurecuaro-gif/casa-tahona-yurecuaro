# Consumo

Ruta: `/vinos/consumo`. Contrato actualizado desde el código vigente al 14 de diciembre de 2026.

## CT-10.01 — Crear salida

Cliente activo de la sucursal, fecha de devolución, piezas enteras, precio y presentaciones base. Descuenta stock en una transacción; UUID idempotente.

Aceptación: ejecutar con usuario autorizado; verificar resultado persistido, conservación de existencias y rechazo de operaciones inválidas.

## CT-10.02 — Bloqueo por vencimientos

Rechaza clientes con crédito vencido, consumo vencido o crédito sin vencimiento conocido.

Aceptación: ejecutar con usuario autorizado; verificar resultado persistido, conservación de existencias y rechazo de operaciones inválidas.

## CT-10.03 — Editar salida abierta

Cambiar cliente, vencimiento, cantidades y precios con motivo; registra antes/después y ajusta diferencia de stock.

Aceptación: ejecutar con usuario autorizado; verificar resultado persistido, conservación de existencias y rechazo de operaciones inválidas.

## CT-10.04 — Liquidar

Registrar devoluciones por partida; vender únicamente lo consumido sin volver a descontar stock. Caja del día obligatoria cuando hay venta.

Aceptación: ejecutar con usuario autorizado; verificar resultado persistido, conservación de existencias y rechazo de operaciones inválidas.

## CT-10.05 — Crédito

Liquidación a crédito respeta línea disponible y vencimientos; genera venta y fecha de vencimiento.

Aceptación: ejecutar con usuario autorizado; verificar resultado persistido, conservación de existencias y rechazo de operaciones inválidas.

## CT-10.06 — Cancelar salida

Motivo y auditoría obligatorios; devuelve stock una sola vez; conserva folio.

Aceptación: ejecutar con usuario autorizado; verificar resultado persistido, conservación de existencias y rechazo de operaciones inválidas.

## CT-10.07 — Revertir venta liquidada

Revierte la liquidación y existencias atómicamente; bloquea abonos pendientes de conciliación.

Aceptación: ejecutar con usuario autorizado; verificar resultado persistido, conservación de existencias y rechazo de operaciones inválidas.

## CT-10.08 — Alertas

Actualizar cada minuto mientras la aplicación está abierta; mostrar vencidos y vencimientos del día.

Aceptación: ejecutar con usuario autorizado; verificar resultado persistido, conservación de existencias y rechazo de operaciones inválidas.

## CT-10.09 — Ticket

Imprimir folio, cliente, productos, salidas, devoluciones, fechas y estado.

Aceptación: ejecutar con usuario autorizado; verificar resultado persistido, conservación de existencias y rechazo de operaciones inválidas.

