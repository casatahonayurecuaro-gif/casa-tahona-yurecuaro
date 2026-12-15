# 06. Corte personalizado

Estado: interfaz y servicios extraídos; contratos adaptados al nuevo Supabase.

Ruta: `/vinos/corte-personalizado`.

Presentación: `components/Vinos/VinosCustomCutScreen.tsx`. Servicio: `services/vinos/cashRegister.service.ts`.

## Requisitos de paridad

### CT-06.01 — Corte por fecha y hora

Reconstruir un resumen de ventas entre una fecha y hora inicial y final.

Regla del sistema original: Interpreta el rango en horario de México. No altera las sesiones guardadas ni registra una nueva conciliación de caja.

Dependencias: Ventas; servicio de caja.

Evidencia del levantamiento original: `components/Vinos/VinosCustomCutScreen.tsx:135; services/vinos/cashRegister.service.ts:437`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-06.02 — Corte por cajero o de todos

Filtrar el corte por un empleado o incluir a todos los cajeros.

Regla del sistema original: Los empleados se obtienen de las fuentes de usuarios y operaciones disponibles.

Dependencias: Usuarios; ventas.

Evidencia del levantamiento original: `components/Vinos/VinosCustomCutScreen.tsx:56; components/Vinos/VinosCustomCutScreen.tsx:240`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

### CT-06.03 — Impresión del corte reconstruido

Generar un ticket PDF con importes por método; descuentos; cancelaciones y cantidad vendida.

Regla del sistema original: El corte personalizado usa efectivo inicial cero y no tiene efectivo entregado ni diferencia de arqueo. También existe acceso desde Reportes.

Dependencias: CT-06.01; generación PDF.

Evidencia del levantamiento original: `services/vinos/cashRegister.service.ts:437; components/Vinos/VinosReportsScreen.tsx:561`. Los números de línea corresponden al levantamiento de septiembre y pueden haber cambiado.

Criterio de aceptación: con sesión válida y sucursal autorizada, reproducir esta operación y sus restricciones; verificar persistencia y visualización al recargar. Rechazar acceso desde otra organización/sucursal.

## Cambios deliberados respecto al original

Consultar [decisiones de arquitectura](../../adr/0001-extraction.md). Se conserva el comportamiento de la interfaz; la autenticación, auditoría, adjuntos y las operaciones transaccionales usan la infraestructura independiente. Las credenciales, datos históricos y servidores originales no forman parte de la copia.
