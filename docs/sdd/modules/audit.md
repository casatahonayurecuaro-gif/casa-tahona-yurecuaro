# 08. Auditorías

Estado: interfaz y servicios extraídos; contratos adaptados al nuevo Supabase.

Ruta: `/vinos/auditorias`.

Presentación: `components/Vinos/VinosAuditScreen.tsx`. Servicio: `services/vinos/../audit/audit.service.ts`.

## Requisitos de paridad

### CT-08.01 — Bitácora de operaciones

Consultar eventos registrados de Casa Tahona con fecha; usuario; entidad; acción y motivo.

Regla del sistema original: Cubre los eventos que las acciones envían al servicio compartido de auditoría; no implica registro automático de cualquier cambio de base de datos.

Dependencias: Usuarios; servicio de auditoría.

Evidencia del levantamiento original: `components/Vinos/VinosAuditScreen.tsx:140; services/audit/audit.service.ts:1`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-08.02 — Búsqueda y filtros de auditoría

Buscar por usuario; descripción o motivo y filtrar por entidad; acción y fechas.

Regla del sistema original: Incluye limpieza de filtros; recarga y paginación. El selector de entidad ofrece ventas; compras; productos; clientes y proveedores.

Dependencias: Bitácora.

Evidencia del levantamiento original: `components/Vinos/VinosAuditScreen.tsx:140; components/Vinos/VinosAuditScreen.tsx:243`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-08.03 — Consulta de motivos y detalle de ventas

Abrir un evento para conocer responsable; sucursal; motivo e información guardada de una venta registrada o eliminada.

Regla del sistema original: El detalle de productos depende de que el evento incluya una copia de los datos de la operación.

Dependencias: Bitácora; datos del evento.

Evidencia del levantamiento original: `components/Vinos/VinosAuditScreen.tsx:349; components/Vinos/VinosAuditScreen.tsx:401`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-08.04 — Conteos de eventos y usuarios

Mostrar total de registros; eventos visibles; eliminaciones y usuarios distintos.

Regla del sistema original: El conteo de eliminaciones y usuarios distintos corresponde a la página cargada; no a toda la bitácora.

Dependencias: Bitácora.

Evidencia del levantamiento original: `components/Vinos/VinosAuditScreen.tsx:172; components/Vinos/VinosAuditScreen.tsx:199`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

## Cambios deliberados respecto al original

Consultar [decisiones de arquitectura](../../adr/0001-extraction.md). Se conserva el comportamiento de la interfaz; la autenticación, auditoría, adjuntos y las operaciones transaccionales usan la infraestructura independiente. Las credenciales, datos históricos y servidores originales no forman parte de la copia.
