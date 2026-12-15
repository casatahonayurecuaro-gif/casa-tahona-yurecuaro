# ADR-0001: extracción compatible de Casa Tahona

Fecha: 2026-12-14. Estado: aceptado para la implementación local.

## Contexto

El módulo original es una SPA Vite que combina varias unidades de negocio. Casa Tahona usa una base de vinos, autenticación y perfiles de la base principal y APIs compartidas para auditoría/archivos/mensajería. Su inventario físico tiene ámbito fijo.

## Decisión

Preservar íntegramente los componentes y servicios del módulo como base de compatibilidad, conectándolos a Next.js mediante una entrada cliente sin SSR para las funciones que usan `window` y `localStorage`. Construir navegación exclusiva y unificar el backend nuevo en Supabase Auth/Postgres/Storage/Edge Functions. Especificar los contratos por requisito CT antes de futuras modificaciones.

## Adaptaciones intencionales

- Autenticación independiente por correo/contraseña de Supabase Auth; no reutiliza el login RPC ni las sesiones LOPAR.
- Sustituir el selector fijo por membresías de sucursal; inventario por ID de sucursal.
- Auditoría PostgreSQL en vez del endpoint externo compartido.
- Storage privado en vez de Cloudinary/API compartida; se conservan nombres históricos de campos para compatibilidad.
- Ventas, compras y cancelación de ventas transaccionales para impedir datos parciales bajo concurrencia/fallos.
- Caja del día validada también en servidor; cancelación de venta con abonos requiere conciliarlos previamente.
- Funciones heredadas invoker en vez de definer; RLS y FK compuestas preservan aislamiento.
- Tailwind y fuente Inter compilados/servidos localmente; se corrigen errores de tipos heredados sin tocar origen.

## Consecuencias y límites

La interfaz de los módulos se conserva, mientras la navegación exterior cambia a una aplicación independiente. La fidelidad de reglas que solo existan en triggers remotos necesita comparar con una exportación del esquema original. Los servicios heredados de monedero, edición de tipo de pago y abonos conservan varias operaciones de cliente; conviene migrarlos a RPC si una especificación futura exige garantías transaccionales para fallos intermedios. No se declara resuelto ese riesgo por el hecho de que las pantallas compilen.
