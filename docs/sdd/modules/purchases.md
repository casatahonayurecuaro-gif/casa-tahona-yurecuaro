# 02. Compras / Entradas

Estado: interfaz y servicios extraídos; contratos adaptados al nuevo Supabase.

Ruta: `/vinos/compras`.

Presentación: `components/Vinos/VinosPurchasesScreen.tsx`. Servicio: `services/vinos/purchases.service.ts`.

## Requisitos de paridad

### CT-02.01 — Registro de compra de mercancía

Capturar proveedor; fecha; referencia; observaciones y productos de una compra.

Regla del sistema original: Exige al menos un producto; cantidades positivas y costos no negativos.

Dependencias: Productos; proveedores.

Evidencia del levantamiento original: `components/Vinos/VinosPurchasesScreen.tsx:364; services/vinos/purchases.service.ts:118`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-02.02 — Búsqueda y escaneo de productos

Localizar productos por código o nombre para agregarlos a la entrada.

Regla del sistema original: Incluye búsqueda durante la captura de la compra.

Dependencias: Productos; código de barras.

Evidencia del levantamiento original: `components/Vinos/VinosPurchasesScreen.tsx:769`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-02.03 — Alta de producto durante una entrada

Crear un producto nuevo sin abandonar la captura de compra e incorporarlo a la entrada.

Regla del sistema original: Reutiliza el formulario de productos con unidades; precios y equivalencias.

Dependencias: CT-03.01; catálogos.

Evidencia del levantamiento original: `components/Vinos/VinosPurchasesScreen.tsx:296; components/Vinos/VinosPurchasesScreen.tsx:790`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-02.04 — Presentaciones y costos de compra

Capturar unidad de compra; cantidad y costo; calcular subtotal y total.

Regla del sistema original: Conserva el factor de conversión y la cantidad en unidades base para cada renglón.

Dependencias: Productos; equivalencias.

Evidencia del levantamiento original: `components/Vinos/VinosPurchasesScreen.tsx:896; services/vinos/purchases.service.ts:147`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-02.05 — Entrada de mercancía vinculada a compra

Registrar los renglones que representan la entrada de productos al inventario.

Regla del sistema original: El servicio inserta compra y partidas; no actualiza product_stocks directamente. La actualización automática depende de reglas de base de datos no verificadas en esta revisión.

Dependencias: Compras; inventario; reglas de base de datos.

Evidencia del levantamiento original: `services/vinos/purchases.service.ts:118; services/vinos/products.service.ts:219`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-02.06 — Marcado de compra a crédito

Distinguir una compra a crédito de una compra de contado.

Regla del sistema original: Es un indicador de la compra. No se encontró en este módulo un flujo de abonos o cuentas por pagar al proveedor.

Dependencias: Compras.

Evidencia del levantamiento original: `components/Vinos/VinosPurchasesScreen.tsx:855; services/vinos/purchases.service.ts:17`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-02.07 — Historial y detalle de compras

Buscar entradas; filtrar por fechas y proveedor; consultar productos e importes.

Regla del sistema original: Incluye referencia; proveedor; fecha; total y detalle de las partidas.

Dependencias: Compras.

Evidencia del levantamiento original: `components/Vinos/VinosPurchasesScreen.tsx:654; services/vinos/purchases.service.ts:71; services/vinos/purchases.service.ts:99`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-02.08 — Edición de datos de compra

Corregir proveedor; fecha; referencia; observaciones y condición de crédito.

Regla del sistema original: La edición disponible cambia datos generales; no modifica productos; cantidades ni costos de las partidas.

Dependencias: Compras.

Evidencia del levantamiento original: `components/Vinos/VinosPurchasesScreen.tsx:445; services/vinos/purchases.service.ts:172`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-02.09 — Baja de compra con motivo

Retirar una compra del historial activo registrando una observación obligatoria.

Regla del sistema original: Es una baja lógica. El servicio no revierte stock directamente; verificar las reglas de base de datos antes de replicar el efecto en inventario.

Dependencias: Compras; inventario; auditoría.

Evidencia del levantamiento original: `components/Vinos/VinosPurchasesScreen.tsx:468; services/vinos/purchases.service.ts:163`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-02.10 — Alta y consulta de proveedores

Crear proveedores y buscarlos por nombre; RFC; teléfono o correo electrónico.

Regla del sistema original: La pantalla captura nombre; teléfono; RFC y correo. Los proveedores están disponibles en el selector de compras.

Dependencias: Catálogo de proveedores.

Evidencia del levantamiento original: `components/Vinos/VinosPurchasesScreen.tsx:1222; components/Vinos/VinosPurchasesScreen.tsx:1334`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-02.11 — Edición y baja de proveedores

Actualizar datos o desactivar un proveedor conservando una nota del cambio.

Regla del sistema original: La edición y eliminación solicitan motivo; la baja cambia el estado activo y las acciones generan auditoría.

Dependencias: Proveedores; auditoría.

Evidencia del levantamiento original: `components/Vinos/VinosPurchasesScreen.tsx:1360; components/Vinos/VinosPurchasesScreen.tsx:1397; services/vinos/catalog.service.ts:135`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-02.12 — Resumen de compras

Consultar monto de compras del mes; proveedores involucrados y número de compras a crédito.

Regla del sistema original: Los indicadores se calculan con las compras cargadas en el historial y pueden variar con sus filtros.

Dependencias: Historial de compras.

Evidencia del levantamiento original: `components/Vinos/VinosPurchasesScreen.tsx:348; components/Vinos/VinosPurchasesScreen.tsx:633`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

## Cambios deliberados respecto al original

Consultar [decisiones de arquitectura](../../adr/0001-extraction.md). Se conserva el comportamiento de la interfaz; la autenticación, auditoría, adjuntos y las operaciones transaccionales usan la infraestructura independiente. Las credenciales, datos históricos y servidores originales no forman parte de la copia.
