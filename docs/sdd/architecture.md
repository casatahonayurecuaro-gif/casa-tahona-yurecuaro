# Arquitectura

## Capas y dependencias

| Capa | Archivos | Responsabilidad |
| --- | --- | --- |
| Entrada Next | `app/` | App Router, layout, estilos locales, metadatos |
| Aplicación | `src/application/` | Sesión, membresías, sucursal activa, navegación y composición de módulos |
| Presentación | `components/Vinos/` | Pantallas y modales extraídos; validación inmediata y experiencia original |
| Servicios | `services/vinos/` | Contratos funcionales, consultas, documentos, caja, ventas y consumo |
| Infraestructura | `src/infrastructure/supabase.ts`, `services/audit/` | Cliente Supabase autenticado, ámbito de sucursal y auditoría persistida |
| Persistencia | `supabase/migrations/` | Modelo, restricciones, transacciones, RLS y Storage |
| Integraciones | `supabase/functions/`, `services/printing/` | WhatsApp autenticado y QZ Tray |
| Especificaciones | `docs/sdd/`, `docs/adr/` | Requisitos, aceptación, decisiones, trazabilidad y evidencia |

No se reescribieron arbitrariamente las pantallas para mantener paridad. El nombre técnico `Vinos` se conserva en los adaptadores; no añade otra unidad de negocio a la aplicación.

## Organización y sucursal

`tenants` identifica la organización. `branches` identifica sucursales con ID global único y código único dentro de la organización. `branch_memberships` vincula usuario autenticado, sucursal, rol, permisos de navegación y estado activo.

La sesión pertenece a Supabase Auth. Cada consulta operativa añade `x-branch-id`; el servidor obtiene `tenant_id` de la membresía real y nunca confía en una organización elegida libremente por el navegador. Las tablas operativas tienen `tenant_id` y `scope_branch_id`, con valores por defecto derivados de la solicitud. RLS rechaza lectura/escritura fuera de ese ámbito. Claves foráneas compuestas impiden vincular partidas, clientes, unidades o productos de otra sucursal u organización.

El layout de Next.js mantiene montados la sesión, el menú lateral y la barra superior al navegar entre módulos. Cada página se inserta en el contenido principal, donde también aparece su estado de carga. Al cambiar de sucursal se remonta la pantalla del módulo. No existe fallback silencioso a la primera sucursal si un código no se resuelve. El inventario físico dejó de usar el singleton `casa-tahona` y usa el ID de sucursal convertido a texto para conservar su contrato TypeScript.

Los catálogos también son por sucursal. Compartir productos entre sucursales requerirá una especificación nueva y una migración explícita; no se deduce de que exista multitenencia.

## Acceso

Los administradores de la organización pueden gestionar [Configuración](modules/settings.md). Los roles personalizados se guardan en `configuration_roles` y cada membresía del empleado referencia el rol asignado. Un permiso operativo habilita la consulta del módulo correspondiente. Las reglas RLS verifican membresía, sucursal activa y permiso. Las RPC transaccionales usan un rol interno de PostgreSQL con acceso a tablas operativas limitado por RLS. Los permisos anteriores de navegación siguen siendo compatibles con las membresías existentes.

La administración de sucursales y roles usa RPC acotadas a la organización de la sucursal activa. El alta en Supabase Auth pasa por el servidor Next.js y la asignación de empleado se guarda en una transacción. La aplicación consulta permisos efectivos al cargar la sesión y al volver a enfocarse. Supabase valida la membresía en cada operación, incluidas las solicitudes con tokens de una sesión anterior a una baja.

## Transacciones y efectos

Las ventas usan la función atómica extraída, con bloqueo de stock y conservación de pagos divididos y autorizaciones. Las compras y cancelaciones de venta se ejecutan en RPC transaccionales nuevas. Consumo conserva las RPC originales adaptadas a `security invoker` para que no eludan RLS. El inventario físico modifica conteos; los ajustes de existencias se mantienen como operación distinta.

La auditoría vive en PostgreSQL, tiene actor impuesto por el servidor y no admite cambios ni borrados por el cliente. Ciertos flujos heredados registran autorización antes de ejecutar el cambio; ese evento no debe confundirse con confirmación de ejecución.

Los documentos usan bucket privado y enlaces firmados renovados al listar. Storage verifica membresía desde el camino `tenant/sucursal/archivo`; no depende de que Storage reenvíe el header de sucursal. WhatsApp valida el JWT y consulta el envío persistido, sin confiar en el destinatario ni texto enviado por el cliente.

## Dependencias verificadas

Next.js App Router, cliente browser-only para el módulo heredado y Tailwind compilado localmente. Versiones exactas fijadas en `package-lock.json`. Referencias de diseño: [Next.js](https://nextjs.org/docs/app), [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security). Inter y recursos de marca se sirven localmente.

El despliegue en Cloudflare Workers usa OpenNext y la configuración versionada de `wrangler.jsonc`. El mismo nombre identifica el Worker y su enlace interno. Los secretos se proporcionan desde Cloudflare siguiendo la [guía operativa](../operations.md).
