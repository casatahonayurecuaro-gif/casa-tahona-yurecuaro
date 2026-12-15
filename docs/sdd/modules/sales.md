# 01. Caja / Venta

Estado: interfaz y servicios extraídos; contratos adaptados al nuevo Supabase.

Ruta: `/vinos/ventas`.

Presentación: `components/Vinos/VinosPOSScreen.tsx`. Servicio: `services/vinos/sales.service.ts`.

## Requisitos de paridad

### CT-01.01 — Apertura de caja por cajero

Registrar el efectivo inicial y las observaciones del turno con usuario y fecha.

Regla del sistema original: La sesión corresponde a un cajero y una sucursal.

Dependencias: Usuarios; sucursal.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:285; services/vinos/cashRegister.service.ts:343`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.02 — Caja abierta obligatoria

Bloquear el catálogo y el cobro hasta registrar la apertura de caja.

Regla del sistema original: La restricción está aplicada en la pantalla de venta; validar su equivalente en el servidor del nuevo sistema.

Dependencias: CT-01.01.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:666; components/Vinos/VinosPOSScreen.tsx:1277`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.03 — Cierre y conciliación de efectivo

Consultar el resumen del turno y registrar efectivo entregado y observaciones.

Regla del sistema original: Calcula diferencia contra efectivo inicial más ventas en efectivo. El cálculo consultado no incorpora abonos de crédito ni recargas de monedero.

Dependencias: Caja; ventas.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:320; services/vinos/cashRegister.service.ts:150; services/vinos/cashRegister.service.ts:395`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.04 — Cierre de cajas vencidas

Cerrar sesiones que permanecieron abiertas al terminar su día de operación.

Regla del sistema original: Usa las 23:59:59 de Ciudad de México. Se ejecuta al consultar u operar cajas; el script SQL también contempla programación. Despliegue no verificado.

Dependencias: Caja; horario de operación.

Evidencia del levantamiento original: `services/vinos/cashRegister.service.ts:254; vinos_caja_auto_cierre_y_venta_atomica.sql:1`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.05 — Historial de aperturas y cierres

Consultar cajero; fechas; efectivo inicial; efectivo esperado; entregado y diferencias.

Regla del sistema original: Incluye búsqueda por cajero; fecha de apertura y paginación. La consulta de sesiones tiene un límite de 100 registros.

Dependencias: Caja.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:386; services/vinos/cashRegister.service.ts:326`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.06 — Impresión del corte de caja

Generar un comprobante PDF del cierre e imprimirlo.

Regla del sistema original: El corte muestra importes por forma de pago; descuentos; cancelaciones y datos del turno.

Dependencias: Caja; generación PDF.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:339; services/vinos/cashRegisterReceiptPdf.ts:36`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.07 — Consulta y búsqueda de productos

Localizar productos por nombre; SKU o código de barras y consultar existencias.

Regla del sistema original: Requiere caja abierta y productos activos con sus presentaciones configuradas.

Dependencias: Productos; inventario; caja.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:1444`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.08 — Carrito y presentaciones de venta

Agregar productos; elegir unidad y cantidad; modificar cantidades; retirar renglones o vaciar el carrito.

Regla del sistema original: Convierte las presentaciones a unidades base y consolida renglones con la misma presentación; precio y autorización.

Dependencias: Productos; equivalencias.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:666; components/Vinos/VinosPOSScreen.tsx:732; services/vinos/sales.service.ts:93`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.09 — Precio automático por volumen

Aplicar menudeo; medio mayoreo o mayoreo según la cantidad capturada y la configuración del producto.

Regla del sistema original: Los umbrales se comparan en unidades base. La selección automática se calcula para la cantidad del renglón.

Dependencias: CT-03.07; CT-03.08.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:569`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.10 — Precio especial por producto

Capturar un precio excepcional y el nombre de quien lo autoriza.

Regla del sistema original: Exige precio mayor a cero y al menos tres caracteres de autorización. Es una captura de nombre; no una aprobación independiente con contraseña.

Dependencias: Productos; auditoría.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:666; vinos_precio_especial.sql:1`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.11 — Validación y descuento de existencias

Impedir cantidades superiores al stock disponible y descontar unidades base al registrar la venta.

Regla del sistema original: Considera otras líneas del mismo producto en el carrito. La función SQL de venta atómica existe como script pero el servicio actual inserta por etapas.

Dependencias: Inventario; ventas.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:643; services/vinos/sales.service.ts:412`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.12 — Venta a público general o cliente registrado

Asociar un cliente a la venta o realizarla sin un cliente identificado.

Regla del sistema original: El cliente registrado permite usar crédito; saldo a favor y promociones personales.

Dependencias: Clientes para venta identificada.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:2069; components/Vinos/VinosPOSScreen.tsx:1277`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.13 — Consulta financiera rápida del cliente

Mostrar límite de crédito; deuda; disponible y saldo a favor desde caja.

Regla del sistema original: Los accesos de edición; abonos; recarga y exportación dentro de este modal están deshabilitados. Se operan en Clientes.

Dependencias: Clientes; crédito; monedero.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:1267; components/Vinos/VinosPOSScreen.tsx:2670`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.14 — Efectivo y cálculo de cambio

Registrar efectivo recibido y calcular el cambio de la venta.

Regla del sistema original: El importe recibido debe cubrir lo que corresponde cobrar en efectivo.

Dependencias: Venta; caja.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:1277; components/Vinos/VinosPOSScreen.tsx:2334`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.15 — Registro de pago por transferencia o tarjeta

Clasificar la venta como pagada por transferencia bancaria o tarjeta.

Regla del sistema original: Registra el método elegido. No se encontró conexión de esta pantalla con una terminal o pasarela para ejecutar el cobro.

Dependencias: Venta; caja.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:2196`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.16 — Comisión por pago con tarjeta

Agregar y desglosar una comisión bancaria en la venta y su comprobante.

Regla del sistema original: La tasa actual está fija en 3%. También se aplica a la parte pagada con tarjeta en una venta mixta.

Dependencias: CT-01.15; política comercial.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:64; components/Vinos/VinosPOSScreen.tsx:2258`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.17 — Venta a crédito

Registrar una deuda a nombre del cliente seleccionado.

Regla del sistema original: Valida el monto contra el crédito disponible mostrado por la pantalla.

Dependencias: Clientes; límite de crédito; cobranza.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:1277; components/Vinos/VinosPOSScreen.tsx:2226`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.18 — Pago mixto de crédito y contado

Dejar parte de la venta a crédito y cobrar el resto en efectivo; transferencia o tarjeta.

Regla del sistema original: El pago mixto implementado combina crédito con un método adicional; no ofrece dividir libremente entre varios métodos de contado.

Dependencias: CT-01.17; formas de pago.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:2226; vinos_split_credit_payments.sql:1`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.19 — Pago con saldo a favor

Aplicar parte o todo el saldo disponible del cliente al importe de la venta.

Regla del sistema original: Requiere monedero habilitado. Descuenta el saldo y registra el movimiento asociado a la venta.

Dependencias: CT-04.17; CT-04.18.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:2279; services/vinos/sales.service.ts:412`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.20 — Descuento manual con justificación

Aplicar un descuento porcentual capturado por el operador.

Regla del sistema original: Acepta un porcentaje mayor a cero y hasta 100%; exige justificación de al menos cinco caracteres y sustituye el cupón o promoción aplicada.

Dependencias: Venta; auditoría.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:786; components/Vinos/VinosPOSScreen.tsx:798`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.21 — Canje de cupones y promociones

Validar un código y descontar el beneficio de la compra.

Regla del sistema original: Cupones: porcentaje o monto fijo; vigencia; compra mínima y límite de usos. Promociones: porcentaje; vigencia; cliente asignado y uso único. No hay pantalla de alta de cupones genéricos.

Dependencias: Campañas para promociones personales; catálogo de cupones.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:816; services/vinos/sales.service.ts:600`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.22 — Nota de venta e impresión

Generar e imprimir el PDF de venta y volver a imprimirlo desde el historial.

Regla del sistema original: Incluye productos; cantidades; precios; descuentos; pagos; comisión; cajero y observaciones. No equivale a facturación fiscal.

Dependencias: Venta; generación PDF.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:1187; components/Vinos/VinosPOSScreen.tsx:1277; services/vinos/saleTicketPdf.ts:86`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.23 — Consulta y filtros de ventas

Buscar ventas; filtrar por fechas y cajero; consultar detalle de productos e importes.

Regla del sistema original: Identifica el tipo de pago o venta y ofrece paginación local. El servicio recupera hasta 500 ventas por consulta.

Dependencias: Ventas; usuarios.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:849; components/Vinos/VinosPOSScreen.tsx:983; services/vinos/sales.service.ts:117`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.24 — Cambio del tipo de pago de una venta

Cambiar una venta entre efectivo y crédito y ajustar el uso de saldo a favor.

Regla del sistema original: Requiere observación; guarda el historial del cambio. La pantalla de edición solo ofrece efectivo y crédito.

Dependencias: Ventas; clientes; auditoría.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:1053; components/Vinos/VinosPOSScreen.tsx:2895; services/vinos/sales.service.ts:280`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.25 — Cancelación de venta con motivo

Dar de baja una venta y conservar su motivo y detalle en auditoría.

Regla del sistema original: El servicio contempla reponer stock; devolver saldo usado; reactivar promoción y reducir usos del cupón. Es cancelación completa; no devolución parcial.

Dependencias: Ventas; inventario; auditoría; beneficios aplicados.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:1153; services/vinos/sales.service.ts:158`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-01.26 — Observaciones de la venta

Guardar notas libres e incluir la justificación de descuentos o precios especiales.

Regla del sistema original: Se conservan con la operación y se incorporan al comprobante.

Dependencias: Venta.

Evidencia del levantamiento original: `components/Vinos/VinosPOSScreen.tsx:1315; components/Vinos/VinosPOSScreen.tsx:2307`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

## Cambios deliberados respecto al original

Consultar [decisiones de arquitectura](../../adr/0001-extraction.md). Se conserva el comportamiento de la interfaz; la autenticación, auditoría, adjuntos y las operaciones transaccionales usan la infraestructura independiente. Las credenciales, datos históricos y servidores originales no forman parte de la copia.
