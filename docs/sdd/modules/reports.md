# 05. Reportes / CRM

Estado: interfaz y servicios extraídos; contratos adaptados al nuevo Supabase.

Ruta: `/vinos/reportes`.

Presentación: `components/Vinos/VinosReportsScreen.tsx`. Servicio: `services/vinos/reports.service.ts`.

## Requisitos de paridad

### CT-05.01 — Consulta por periodo

Seleccionar hoy; semana; mes; 90 días; año o fechas manuales.

Regla del sistema original: Los indicadores se recalculan para el rango seleccionado. Algunas tarjetas comparativas usan periodos calendario actuales.

Dependencias: Ventas; compras; inventario.

Evidencia del levantamiento original: `components/Vinos/VinosReportsScreen.tsx:716; services/vinos/reports.service.ts:155`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-05.02 — Indicadores comerciales

Consultar número de ventas; importe de ingresos y ticket promedio.

Regla del sistema original: Se basan en ventas registradas; no equivalen a flujo de efectivo cobrado ni a conciliación bancaria.

Dependencias: Ventas.

Evidencia del levantamiento original: `components/Vinos/VinosReportsScreen.tsx:774; services/vinos/reports.service.ts:155`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-05.03 — Utilidad estimada y porcentaje

Estimar utilidad de las ventas a partir de los costos de compra disponibles.

Regla del sistema original: Usa el último costo localizado por producto. El indicador llamado Margen utilidad calcula utilidad dividida entre costo; no entre ingresos.

Dependencias: Ventas; compras; calidad de costos.

Evidencia del levantamiento original: `services/vinos/reports.service.ts:198; services/vinos/reports.service.ts:371; services/vinos/reports.service.ts:404`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-05.04 — Valor estimado del inventario

Calcular el valor de existencias usando el costo de compra obtenido para cada producto.

Regla del sistema original: Sin un costo localizado en compras el cálculo usa cero. No representa por sí solo una valuación contable.

Dependencias: Inventario; compras.

Evidencia del levantamiento original: `services/vinos/reports.service.ts:230; components/Vinos/VinosReportsScreen.tsx:778`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-05.05 — Ventas y utilidad por periodo

Comparar ventas; importes y utilidad de hoy; semana; mes y año.

Regla del sistema original: Muestra cuatro resúmenes en paralelo.

Dependencias: Ventas; costos de compra.

Evidencia del levantamiento original: `components/Vinos/VinosReportsScreen.tsx:686; components/Vinos/VinosReportsScreen.tsx:784`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-05.06 — Análisis por día y horario

Ver los días de mayor venta; distribución por hora y horas fuertes o bajas.

Regla del sistema original: Presenta gráficos y listados con número de ventas e importes.

Dependencias: Ventas con fecha y hora.

Evidencia del levantamiento original: `components/Vinos/VinosReportsScreen.tsx:810; components/Vinos/VinosReportsScreen.tsx:933`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-05.07 — Ranking de productos más vendidos

Consultar los productos con mayor cantidad vendida y su importe de venta.

Regla del sistema original: El ranking corresponde a la información de ventas del periodo.

Dependencias: Detalle de ventas; productos.

Evidencia del levantamiento original: `components/Vinos/VinosReportsScreen.tsx:847`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-05.08 — Productos rentables y con pérdida

Identificar productos con mayor utilidad y productos sin utilidad o con pérdida.

Regla del sistema original: Usa la misma estimación de costos del reporte; depende de que las compras tengan costos correctos.

Dependencias: CT-05.03; detalle de ventas.

Evidencia del levantamiento original: `components/Vinos/VinosReportsScreen.tsx:869; components/Vinos/VinosReportsScreen.tsx:891`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-05.09 — Listado de productos con poco inventario

Revisar productos cuyo stock está en el mínimo configurado o por debajo.

Regla del sistema original: Muestra producto; SKU; stock actual y mínimo.

Dependencias: Productos; existencias mínimas.

Evidencia del levantamiento original: `components/Vinos/VinosReportsScreen.tsx:912`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-05.10 — Revisión y reimpresión de cierres

Consultar historial de caja desde reportes y volver a imprimir cortes.

Regla del sistema original: Muestra datos de la sesión; cajero y conciliación. Comparte el servicio de caja con el punto de venta.

Dependencias: Caja; generación PDF.

Evidencia del levantamiento original: `components/Vinos/VinosReportsScreen.tsx:632; components/Vinos/VinosReportsScreen.tsx:971`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-05.11 — Detalle de ventas de un corte

Consultar ventas asociadas a una sesión de caja y sus totales.

Regla del sistema original: Permite revisar el detalle de las operaciones que componen el corte.

Dependencias: Caja; ventas.

Evidencia del levantamiento original: `components/Vinos/VinosReportsScreen.tsx:611; services/vinos/cashRegister.service.ts:499`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

## Cambios deliberados respecto al original

Consultar [decisiones de arquitectura](../../adr/0001-extraction.md). Se conserva el comportamiento de la interfaz; la autenticación, auditoría, adjuntos y las operaciones transaccionales usan la infraestructura independiente. Las credenciales, datos históricos y servidores originales no forman parte de la copia.
