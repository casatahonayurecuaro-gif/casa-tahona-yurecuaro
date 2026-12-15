# Inventario físico

Ruta: `/vinos/inventario`. Contrato actualizado desde el código vigente al 14 de diciembre de 2026.

## CT-11.01 — Historial y búsqueda

Crear y buscar inventarios por nombre y fecha dentro de la sucursal activa.

Aceptación: ejecutar con usuario autorizado; verificar resultado persistido, conservación de existencias y rechazo de operaciones inválidas.

## CT-11.02 — Un inventario activo

Restricción única por sucursal; permite cerrar y mantener historial.

Aceptación: ejecutar con usuario autorizado; verificar resultado persistido, conservación de existencias y rechazo de operaciones inválidas.

## CT-11.03 — Captura

Buscar productos por nombre/SKU/código de barras; cantidades de hasta tres decimales, positivas o cero.

Aceptación: ejecutar con usuario autorizado; verificar resultado persistido, conservación de existencias y rechazo de operaciones inválidas.

## CT-11.04 — Diferencias

Observación obligatoria cuando conteo físico difiere del sistema.

Aceptación: ejecutar con usuario autorizado; verificar resultado persistido, conservación de existencias y rechazo de operaciones inválidas.

## CT-11.05 — Guardar captura

Guardar múltiples altas, cambios y bajas de conteos en una transacción; no modifica stock de venta.

Aceptación: ejecutar con usuario autorizado; verificar resultado persistido, conservación de existencias y rechazo de operaciones inválidas.

## CT-11.06 — Eliminar inventario

Modal con motivo obligatorio; guardar evidencia y snapshot en auditoría antes de eliminar.

Aceptación: ejecutar con usuario autorizado; verificar resultado persistido, conservación de existencias y rechazo de operaciones inválidas.

## CT-11.07 — PDF

Reporte con identificación de sucursal, conteos, diferencias y observaciones.

Aceptación: ejecutar con usuario autorizado; verificar resultado persistido, conservación de existencias y rechazo de operaciones inválidas.

