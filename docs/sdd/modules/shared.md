# 09. Servicios compartidos

Estado: interfaz y servicios extraídos; contratos adaptados al nuevo Supabase.

Ruta: `Todas`.

Presentación: `components/Vinos/../Auth/LoginScreen.tsx`. Servicio: `services/vinos/documentUpload.service.ts`.

## Requisitos de paridad

### CT-09.01 — Acceso por usuario y módulo

Controlar qué usuarios pueden entrar a las secciones de Casa Tahona.

Regla del sistema original: Usa el sistema general de autenticación y permisos. El rol VINOS_ADMIN tiene acceso a la unidad vinos; no se debe asumir control fino de cada botón por esta regla.

Dependencias: Autenticación del sistema destino.

Evidencia del levantamiento original: `services/auth/permissions.ts:66; services/auth/permissions.ts:88; components/Users/UsersScreen.tsx:196`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-09.02 — Asignación de sucursal Casa Tahona

Seleccionar automáticamente la sucursal asociada a Casa Tahona al entrar al módulo.

Regla del sistema original: El selector queda fijo mientras se opera Casa Tahona. Una operación con varias sucursales necesitaría adaptar esta regla.

Dependencias: Catálogo de sucursales; permisos.

Evidencia del levantamiento original: `App.tsx:477; components/Layout.tsx:279`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-09.03 — Persistencia separada de la operación

Guardar la información comercial de Casa Tahona en su conexión de datos de vinos.

Regla del sistema original: El módulo depende de su esquema y migraciones. Usuarios; auditoría y funciones externas usan servicios compartidos del sistema.

Dependencias: Base de datos; servicios del sistema destino.

Evidencia del levantamiento original: `services/vinosClient.ts:1; services/audit/audit.service.ts:1; services/vinos/documentUpload.service.ts:1`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-09.04 — Generación de documentos PDF

Producir notas de venta; cortes; recibos de abonos; estados de cuenta; historial de monedero y catálogo.

Regla del sistema original: Los documentos incorporan nombre comercial y datos de Casa Tahona; deberán adaptarse a la nueva empresa.

Dependencias: Generadores PDF; identidad del sistema destino.

Evidencia del levantamiento original: `services/vinos/saleTicketPdf.ts:86; services/vinos/cashRegisterReceiptPdf.ts:36; services/vinos/customerStatementPdf.ts:84`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

## Cambios deliberados respecto al original

Consultar [decisiones de arquitectura](../../adr/0001-extraction.md). Se conserva el comportamiento de la interfaz; la autenticación, auditoría, adjuntos y las operaciones transaccionales usan la infraestructura independiente. Las credenciales, datos históricos y servidores originales no forman parte de la copia.

El acceso admite el correo de Supabase Auth y el username del perfil activo. El alias se autentica en el servidor y se instala en el cliente la sesión de Supabase. La cuenta principal conserva sus permisos al cambiar el alias.
