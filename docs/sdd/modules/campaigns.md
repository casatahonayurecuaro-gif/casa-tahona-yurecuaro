# 07. Campañas

Estado: interfaz y servicios extraídos; contratos adaptados al nuevo Supabase.

Ruta: `/vinos/campanas`.

Presentación: `components/Vinos/VinosCampaignsScreen.tsx`. Servicio: `services/vinos/campaigns.service.ts`.

## Requisitos de paridad

### CT-07.01 — Creación guiada de campañas

Preparar una campaña con nombre; porcentaje de descuento; vigencia; destinatarios y mensaje.

Regla del sistema original: Flujo de cuatro pasos con verificación final; guarda la campaña como borrador.

Dependencias: Clientes.

Evidencia del levantamiento original: `components/Vinos/VinosCampaignsScreen.tsx:263; components/Vinos/VinosCampaignsScreen.tsx:375`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-07.02 — Filtros combinados de destinatarios

Seleccionar clientes por nivel; estado; preferencias; cumpleaños del mes e inactividad.

Regla del sistema original: Combina criterios por intersección y permite indicar los días sin comprar.

Dependencias: Datos de clientes; fecha de última compra.

Evidencia del levantamiento original: `components/Vinos/VinosCampaignsScreen.tsx:194; services/vinos/campaigns.service.ts:196`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-07.03 — Selección manual de destinatarios

Buscar clientes; agregarlos o retirarlos de la lista de la campaña.

Regla del sistema original: Permite combinar clientes filtrados y agregados manualmente; evita repetir al mismo destinatario.

Dependencias: Clientes; campaña.

Evidencia del levantamiento original: `components/Vinos/VinosCampaignsScreen.tsx:219; components/Vinos/VinosCampaignsScreen.tsx:237`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-07.04 — Plantillas y personalización de mensajes

Usar plantillas de promoción; reactivación; cumpleaños o cliente preferente y editar el texto.

Regla del sistema original: Sustituye nombre; código; descuento y fechas de vigencia. Ofrece vista previa antes del envío.

Dependencias: Campaña; clientes.

Evidencia del levantamiento original: `components/Vinos/VinosCampaignsScreen.tsx:35; components/Vinos/VinosCampaignsScreen.tsx:249; services/vinos/campaigns.service.ts:88`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-07.05 — Código de promoción por cliente

Generar un código único de descuento para cada destinatario al enviar la campaña.

Regla del sistema original: Cada código se vincula al cliente; campaña; porcentaje y vigencia y se valida en Caja / Venta.

Dependencias: Campañas; clientes; CT-01.21.

Evidencia del levantamiento original: `services/vinos/campaigns.service.ts:99; services/vinos/campaigns.service.ts:292`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-07.06 — Envío masivo por WhatsApp

Enviar a los destinatarios el mensaje personalizado y su promoción.

Regla del sistema original: Requiere teléfono y servicio WhatsApp mediante función de servidor y proveedor UltraMsg. La pantalla inicia el envío; no se encontró programación automática.

Dependencias: WhatsApp; proveedor externo; clientes.

Evidencia del levantamiento original: `components/Vinos/VinosCampaignsScreen.tsx:314; services/vinos/campaigns.service.ts:292; supabase/functions/whatsapp-send/index.ts:1`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-07.07 — Resultado e historial de campañas

Consultar campañas; vigencia; estado; destinatarios y conteos de envíos correctos y fallidos.

Regla del sistema original: Los conteos reflejan respuesta del servicio de envío; no son confirmaciones de lectura del destinatario.

Dependencias: Campañas; respuesta del proveedor.

Evidencia del levantamiento original: `components/Vinos/VinosCampaignsScreen.tsx:375; services/vinos/campaigns.service.ts:292`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-07.08 — Consulta del uso de promociones

Ver códigos por cliente y distinguir promociones usadas de las no usadas.

Regla del sistema original: Incluye búsqueda de destinatarios; filtros y paginación en el detalle de campaña.

Dependencias: Promociones; ventas.

Evidencia del levantamiento original: `components/Vinos/VinosCampaignsScreen.tsx:301; components/Vinos/VinosCampaignsScreen.tsx:356`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-07.09 — Eliminación de borradores con motivo

Dar de baja una campaña que todavía no se ha enviado.

Regla del sistema original: Exige observación. La pantalla y el servicio impiden eliminar campañas ya enviadas.

Dependencias: Campañas; auditoría.

Evidencia del levantamiento original: `components/Vinos/VinosCampaignsScreen.tsx:337; services/vinos/campaigns.service.ts:280`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

## Cambios deliberados respecto al original

Consultar [decisiones de arquitectura](../../adr/0001-extraction.md). Se conserva el comportamiento de la interfaz; la autenticación, auditoría, adjuntos y las operaciones transaccionales usan la infraestructura independiente. Las credenciales, datos históricos y servidores originales no forman parte de la copia.
