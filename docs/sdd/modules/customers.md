# 04. Clientes

Estado: interfaz y servicios extraídos; contratos adaptados al nuevo Supabase.

Ruta: `/vinos/clientes`.

Presentación: `components/Vinos/VinosCustomersScreen.tsx`. Servicio: `services/vinos/customerMgmt.service.ts`.

## Requisitos de paridad

### CT-04.01 — Alta y edición de clientes

Capturar nombre; teléfono o WhatsApp; correo y fecha de nacimiento.

Regla del sistema original: El teléfono incluye selector de país. La pantalla exige nombre y al menos un tipo de cliente.

Dependencias: Sucursales; tipos de cliente.

Evidencia del levantamiento original: `components/Vinos/VinosCustomersScreen.tsx:510; components/Vinos/VinosCustomersScreen.tsx:1418`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-04.02 — Directorio y búsqueda de clientes

Buscar por nombre; teléfono o correo y consultar resumen del cliente.

Regla del sistema original: Muestra indicadores de total; activos; clientes en riesgo y clientes Oro o Black.

Dependencias: Clientes.

Evidencia del levantamiento original: `components/Vinos/VinosCustomersScreen.tsx:371; components/Vinos/VinosCustomersScreen.tsx:1270`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-04.03 — Tipos y preferencias del cliente

Asignar varias preferencias como vino; whisky; tequila o eventos y crear tipos nuevos.

Regla del sistema original: Los tipos sirven para segmentar campañas. Los tipos nuevos se incorporan a la selección del formulario.

Dependencias: Clientes; campañas si se utilizan.

Evidencia del levantamiento original: `components/Vinos/VinosCustomersScreen.tsx:438; components/Vinos/VinosCustomersScreen.tsx:1461`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-04.04 — Consulta de nivel y estado comercial

Visualizar niveles Bronce; Plata; Oro y Black y estados Activo; Dormido; En riesgo o Perdido.

Regla del sistema original: La pantalla lee estos valores. No se verificó una regla desplegada que los recalcule automáticamente ni un editor de niveles en la ficha.

Dependencias: Datos de clasificación del cliente.

Evidencia del levantamiento original: `components/Vinos/VinosCustomersScreen.tsx:33; components/Vinos/VinosCustomersScreen.tsx:1324`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-04.05 — Archivos del expediente del cliente

Adjuntar; abrir y eliminar documentos del cliente.

Regla del sistema original: La ficha admite hasta dos documentos; JPG; PNG; WEBP o PDF y hasta 10 MB por archivo. Utiliza carga externa de archivos.

Dependencias: Servicio de archivos; expediente.

Evidencia del levantamiento original: `components/Vinos/VinosCustomersScreen.tsx:477; components/Vinos/VinosCustomersScreen.tsx:1563; services/vinos/documentUpload.service.ts:18`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-04.06 — Baja de cliente con motivo

Desactivar clientes y registrar una observación de eliminación.

Regla del sistema original: La baja es lógica; se conserva el registro asociado a las operaciones.

Dependencias: Clientes; auditoría.

Evidencia del levantamiento original: `components/Vinos/VinosCustomersScreen.tsx:1235; services/vinos/customers.service.ts:155`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-04.07 — Configuración de límite de crédito

Habilitar crédito para un cliente y establecer su línea disponible.

Regla del sistema original: El límite se conserva como línea fija; la deuda y el disponible se calculan con ventas y abonos.

Dependencias: Clientes; ventas; abonos.

Evidencia del levantamiento original: `components/Vinos/VinosCustomersScreen.tsx:1509; services/vinos/customerMgmt.service.ts:106`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-04.08 — Resumen financiero del cliente

Consultar límite; deuda actual; crédito disponible y saldo a favor.

Regla del sistema original: La vista de gestión consolida los saldos del cliente.

Dependencias: CT-04.07; CT-04.17; ventas; abonos.

Evidencia del levantamiento original: `components/Vinos/VinosCustomersScreen.tsx:584; components/Vinos/VinosCustomersScreen.tsx:1770`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-04.09 — Consulta de notas de venta a crédito

Revisar folio; importe; abonos y saldo pendiente de cada venta a crédito.

Regla del sistema original: Incluye búsqueda; filtros; impresión y baja de la venta. El nombre Notas de crédito en la pantalla se refiere a ventas a crédito; no a notas fiscales.

Dependencias: Ventas a crédito; abonos.

Evidencia del levantamiento original: `components/Vinos/VinosCustomersScreen.tsx:964; components/Vinos/VinosCustomersScreen.tsx:2047; services/vinos/customerMgmt.service.ts:429`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-04.10 — Registro de abono por nota de venta

Aplicar un pago a una venta a crédito seleccionada y reducir su saldo pendiente.

Regla del sistema original: Exige venta vinculada; monto positivo y un importe no mayor a la deuda pendiente. Guarda deuda anterior y posterior.

Dependencias: CT-04.09; tabla de abonos.

Evidencia del levantamiento original: `components/Vinos/VinosCustomersScreen.tsx:1111; vinos_credit_payment_debt_snapshot.sql:1`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-04.11 — Formas de pago de abonos

Registrar abonos en efectivo; transferencia; cheque o saldo a favor.

Regla del sistema original: El uso de saldo a favor descuenta el monedero y registra su movimiento. Los métodos de cobranza difieren de los disponibles al vender.

Dependencias: CT-04.10; monedero para saldo a favor.

Evidencia del levantamiento original: `components/Vinos/VinosCustomersScreen.tsx:2274; components/Vinos/VinosCustomersScreen.tsx:1111`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-04.12 — Historial y búsqueda de abonos

Consultar pagos registrados; notas vinculadas; método; referencia y comprobantes.

Regla del sistema original: Incluye búsqueda por folio; nota de venta o referencia y acceso a evidencias.

Dependencias: Abonos; ventas a crédito.

Evidencia del levantamiento original: `components/Vinos/VinosCustomersScreen.tsx:953; components/Vinos/VinosCustomersScreen.tsx:1970`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-04.13 — Edición y eliminación de abonos

Corregir monto; método; referencia y notas o eliminar un abono registrado.

Regla del sistema original: La eliminación exige motivo. El servicio contempla revertir el monedero cuando se elimina un pago realizado con saldo a favor; validar consistencia al cambiar métodos.

Dependencias: Abonos; deuda; monedero; auditoría.

Evidencia del levantamiento original: `components/Vinos/VinosCustomersScreen.tsx:795; components/Vinos/VinosCustomersScreen.tsx:2567; services/vinos/customerMgmt.service.ts:397`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-04.14 — Comprobantes adjuntos de abonos

Adjuntar evidencias al registrar un abono; consultar; agregar o quitar archivos después.

Regla del sistema original: La captura inicial admite hasta cuatro archivos; JPG; PNG; WEBP o PDF y 10 MB por archivo.

Dependencias: Abonos; servicio de archivos.

Evidencia del levantamiento original: `components/Vinos/VinosCustomersScreen.tsx:752; components/Vinos/VinosCustomersScreen.tsx:1111; components/Vinos/VinosCustomersScreen.tsx:2299`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-04.15 — Impresión y reimpresión de abonos

Generar un comprobante del pago con cliente; venta; importe; cajero y deuda antes y después.

Regla del sistema original: Se abre al registrar el abono y puede reimprimirse desde el historial para pagos vinculados a una venta.

Dependencias: Abonos; generación PDF.

Evidencia del levantamiento original: `components/Vinos/VinosCustomersScreen.tsx:1056; services/vinos/creditPaymentReceiptPdf.ts:50`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-04.16 — Estado de cuenta en PDF

Exportar límite; deuda; disponible; ventas a crédito; abonos y detalle de productos.

Regla del sistema original: El documento presenta estados Abierta; Parcial y Pagada y calcula vencimiento a 30 días de emisión. No se encontró configuración del plazo en la ficha.

Dependencias: Clientes; crédito; abonos; generación PDF.

Evidencia del levantamiento original: `components/Vinos/VinosCustomersScreen.tsx:625; services/vinos/customerStatementPdf.ts:84`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-04.17 — Habilitación de saldo a favor

Activar el monedero del cliente y capturar un monto inicial.

Regla del sistema original: El formulario de alta o edición permite establecer el saldo y habilitar o deshabilitar su uso.

Dependencias: Clientes.

Evidencia del levantamiento original: `components/Vinos/VinosCustomersScreen.tsx:510; components/Vinos/VinosCustomersScreen.tsx:1541`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-04.18 — Recarga de saldo a favor

Incrementar el saldo del cliente con monto; tipo de depósito y notas.

Regla del sistema original: Requiere monto positivo y tipo de depósito; registra operador y auditoría.

Dependencias: CT-04.17; auditoría.

Evidencia del levantamiento original: `components/Vinos/VinosCustomersScreen.tsx:904; services/vinos/customerMgmt.service.ts:219`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-04.19 — Historial de recargas y consumos

Consultar entradas y salidas del monedero con fecha; usuario y referencia.

Regla del sistema original: Permite revisar movimientos asociados a ventas y abonos.

Dependencias: Movimientos del monedero.

Evidencia del levantamiento original: `components/Vinos/VinosCustomersScreen.tsx:942; components/Vinos/VinosCustomersScreen.tsx:1875`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-04.20 — Historial de saldo en PDF

Exportar el saldo actual y los movimientos de recarga y consumo del cliente.

Regla del sistema original: Genera un documento separado del estado de cuenta de crédito.

Dependencias: CT-04.19; generación PDF.

Evidencia del levantamiento original: `components/Vinos/VinosCustomersScreen.tsx:708; services/vinos/walletHistoryPdf.ts:62`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

## Cambios deliberados respecto al original

Consultar [decisiones de arquitectura](../../adr/0001-extraction.md). Se conserva el comportamiento de la interfaz; la autenticación, auditoría, adjuntos y las operaciones transaccionales usan la infraestructura independiente. Las credenciales, datos históricos y servidores originales no forman parte de la copia.
