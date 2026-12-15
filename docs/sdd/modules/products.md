# 03. Productos

Estado: interfaz y servicios extraídos; contratos adaptados al nuevo Supabase.

Ruta: `/vinos/productos`.

Presentación: `components/Vinos/VinosProductsScreen.tsx`. Servicio: `services/vinos/products.service.ts`.

## Requisitos de paridad

### CT-03.01 — Alta y edición de productos

Administrar nombre; categoría; unidad base; código de barras; costo y existencias mínimas.

Regla del sistema original: El SKU se genera automáticamente. Los nuevos productos comienzan con stock cero.

Dependencias: Categorías; unidades; sucursal.

Evidencia del levantamiento original: `components/Vinos/VinosProductModal.tsx:252; services/vinos/products.service.ts:190`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-03.02 — Búsqueda y filtros del catálogo

Buscar por nombre; SKU o código; seleccionar varias categorías y mostrar stock bajo.

Regla del sistema original: Muestra productos activos con precios y existencias de la sucursal.

Dependencias: Productos; inventario.

Evidencia del levantamiento original: `components/Vinos/VinosProductsScreen.tsx:143`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-03.03 — Gestión de categorías

Crear; renombrar y eliminar categorías para ordenar los productos.

Regla del sistema original: Las categorías se utilizan en la ficha y en los filtros del catálogo.

Dependencias: Productos.

Evidencia del levantamiento original: `components/Vinos/VinosProductsScreen.tsx:1134; services/vinos/catalog.service.ts:36`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-03.04 — Gestión de unidades de medida

Crear; editar y eliminar unidades con nombre y símbolo.

Regla del sistema original: Las unidades se usan como unidad base y como presentaciones de compra o venta.

Dependencias: Productos; compras; ventas.

Evidencia del levantamiento original: `components/Vinos/VinosProductsScreen.tsx:1188; services/vinos/catalog.service.ts:157`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-03.05 — Equivalencias entre unidades

Definir cuántas unidades base contiene cada presentación del producto.

Regla del sistema original: Ejemplo: una caja equivale a varias botellas. Permite precios por presentación y exige una equivalencia de unidad base con factor uno.

Dependencias: CT-03.04.

Evidencia del levantamiento original: `components/Vinos/VinosProductModal.tsx:252; components/Vinos/VinosProductModal.tsx:492`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-03.06 — Configuración de producto divisible

Indicar si un producto admite manejo fraccionado.

Regla del sistema original: La ficha guarda el indicador de divisibilidad. Conviene acordar las validaciones de cantidades fraccionadas del nuevo sistema.

Dependencias: Productos; unidades.

Evidencia del levantamiento original: `components/Vinos/VinosProductModal.tsx:411; services/vinos/products.service.ts:201`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-03.07 — Tres niveles de precio

Definir precios de menudeo; medio mayoreo y mayoreo para cada presentación.

Regla del sistema original: Los precios quedan disponibles para el cálculo automático del punto de venta.

Dependencias: Productos; presentaciones.

Evidencia del levantamiento original: `components/Vinos/VinosProductModal.tsx:492`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-03.08 — Umbrales de precio por cantidad

Configurar desde qué cantidad aplica medio mayoreo y desde cuál aplica mayoreo.

Regla del sistema original: Se expresan en unidades base; mayoreo debe superar medio mayoreo. El formulario propone inicialmente 10 y 20.

Dependencias: CT-03.07; CT-01.09.

Evidencia del levantamiento original: `components/Vinos/VinosProductModal.tsx:69; components/Vinos/VinosProductModal.tsx:458; vinos_price_tier_thresholds.sql:1`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-03.09 — Modo de precio único

Usar un mismo precio para cualquier volumen dentro de cada presentación.

Regla del sistema original: Al activarlo se igualan los tres niveles de precio de cada presentación y dejan de aplicar los umbrales.

Dependencias: Productos; precios.

Evidencia del levantamiento original: `components/Vinos/VinosProductModal.tsx:227; vinos_single_price_mode.sql:1`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-03.10 — Sugerencia de precios desde el costo

Proponer precios de venta al capturar el costo de compra o cambiar una equivalencia.

Regla del sistema original: Propone recargos de 25%; 20% y 15% para menudeo; medio mayoreo y mayoreo. En precio único propone 25%. Los precios son editables.

Dependencias: Costo; presentaciones; política de precios.

Evidencia del levantamiento original: `components/Vinos/VinosProductModal.tsx:95; components/Vinos/VinosProductModal.tsx:222`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-03.11 — Consulta de existencias y mínimos

Mostrar stock disponible; total de unidades y productos que llegaron al mínimo configurado.

Regla del sistema original: La alerta es visual en catálogo y reportes; no se encontró envío automático de alertas de stock.

Dependencias: Inventario; mínimo por producto.

Evidencia del levantamiento original: `components/Vinos/VinosProductsScreen.tsx:143; components/Vinos/VinosProductsScreen.tsx:182`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-03.12 — Ajuste manual de stock

Establecer una nueva existencia por conteo físico; merma o corrección.

Regla del sistema original: Requiere motivo y registra stock anterior y nuevo en auditoría.

Dependencias: Inventario; auditoría.

Evidencia del levantamiento original: `components/Vinos/VinosProductsScreen.tsx:360; services/vinos/products.service.ts:745`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-03.13 — Corrección del último costo de compra

Actualizar el costo de compra de un producto con justificación.

Regla del sistema original: Si existe una compra reciente vinculada modifica su partida y recalcula el total de esa compra; también actualiza el costo del producto.

Dependencias: Productos; compras; auditoría.

Evidencia del levantamiento original: `components/Vinos/VinosProductsScreen.tsx:424; services/vinos/products.service.ts:350`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-03.14 — Estadísticas del producto

Consultar último costo; cantidades e importes comprados y vendidos; stock y ganancia estimada.

Regla del sistema original: La ganancia mostrada se estima usando el último costo de compra; no es costeo histórico contable.

Dependencias: Compras; ventas; inventario.

Evidencia del levantamiento original: `components/Vinos/VinosProductsScreen.tsx:913; services/vinos/products.service.ts:438`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-03.15 — Historial de movimientos del producto

Consultar entradas; salidas y actualizaciones con fecha; usuario; cantidad y detalle.

Regla del sistema original: Muestra stock anterior y posterior reconstruidos o registrados según el tipo de movimiento.

Dependencias: Compras; ventas; auditoría.

Evidencia del levantamiento original: `components/Vinos/VinosProductsScreen.tsx:960; services/vinos/products.service.ts:438`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-03.16 — Listado de productos en PDF

Exportar el catálogo que resulta de la búsqueda y los filtros actuales.

Regla del sistema original: El PDF usa los productos filtrados y los datos de la sucursal.

Dependencias: Productos; generación PDF.

Evidencia del levantamiento original: `components/Vinos/VinosProductsScreen.tsx:166; services/vinos/productsListPdf.ts:53`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-03.17 — Baja protegida de productos

Desactivar un producto con motivo y verificación de contraseña.

Regla del sistema original: Exige que el usuario actual sea SUPERADMIN y valide su propia contraseña; conserva el registro del producto.

Dependencias: Usuarios; autenticación; auditoría.

Evidencia del levantamiento original: `components/Vinos/VinosProductsScreen.tsx:273; components/Vinos/VinosProductsScreen.tsx:304`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

## Cambios deliberados respecto al original

Consultar [decisiones de arquitectura](../../adr/0001-extraction.md). Se conserva el comportamiento de la interfaz; la autenticación, auditoría, adjuntos y las operaciones transaccionales usan la infraestructura independiente. Las credenciales, datos históricos y servidores originales no forman parte de la copia.
