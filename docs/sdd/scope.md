# Alcance y paridad

Solicitud: extraer exclusivamente Casa Tahona, preservando módulos, pantallas y flujos; Next.js + Supabase; SDD; organización Casa Tahona y sucursal inicial Yurécuaro; preparar varias sucursales. El sistema original es de solo lectura.

## Evidencia del original

Se extrajeron todos los archivos de `components/Vinos` y `services/vinos`, sus dos componentes UI compartidos, autenticación visual, utilidades, tipos y recursos públicos necesarios. `source-manifest.json` guarda hashes de los archivos fuente inspeccionados. `source-feature-catalog.csv` contiene 106 funcionalidades inventariadas en septiembre; las especificaciones agregan 16 requisitos actuales de consumo e inventario físico.

Los módulos extraídos son Caja/Venta, Compras/Entradas, Productos, Consumo, Inventario, Clientes, Reportes/CRM, Corte personalizado, Campañas y Auditorías. Se preservan las rutas originales `/vinos/*` y el contenido visual de las pantallas. El contenedor de navegación se simplifica a Casa Tahona y admite selección de sucursal autorizada.

## Límites de la reproducción

Las credenciales del repositorio original respondieron HTTP 401 en una consulta GET de metadatos. No se pudo exportar el esquema activo ni comprobar qué triggers adicionales estaban desplegados. La base nueva se reconstruyó a partir de contratos TypeScript, consultas, migraciones SQL locales y reglas documentadas. La validación local comprueba los contratos ejercitados; no acredita identidad binaria con el esquema de producción ni equivalencia de todas las reglas ocultas en aquel servidor.

No se copiaron `.env`, clientes reales, ventas históricas, contraseñas, dumps MySQL, evidencias ni claves de servicios del sistema anterior. El usuario autorizó Supabase Docker local y proporcionará credenciales nuevas de nube posteriormente. La importación histórica no está ejecutada y necesita una exportación autorizada con sus adjuntos y conciliación por sucursal.

No se crean Materiales, Concretera, Diésel, Transportería, Producción ni el asistente IA del sistema general. Usuarios y sucursales se provisionan por administración de Supabase; los módulos administrativos globales de LOPAR no pertenecen a Casa Tahona.

La revisión automática no sustituye la aceptación operativa de cada requisito CT por el negocio. WhatsApp real, impresora y cajón físico quedan pendientes de configuración y prueba con los equipos/proveedor finales.
