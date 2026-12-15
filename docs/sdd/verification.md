# Evidencia de verificación

## Automatizada

- `npm run typecheck`: comprobación TypeScript de pantallas y servicios.
- `npm test`: 32 pruebas heredadas de búsquedas, equivalencias, inventario físico, borrado auditado e historial de devoluciones.
- `npm run test:db`: 25 escenarios reales sobre Supabase Docker, usando el SDK y servicios TypeScript de la aplicación, no mocks de SQL. Resultado detallado en `database-verification.json`.
- `npm run test:configuration` comprueba sucursales, roles, empleados, aislamiento, revocación con sesiones abiertas y operaciones de caja, ventas, compras, consumo e inventario con roles limitados. Crea y elimina sus propias organizaciones de prueba en Supabase Docker.
- `npm run test:browser`: entrada directa autenticada, navegación por enlaces a los diez módulos operativos y Configuración, historial, menú móvil y validaciones en los modales de producto, sucursal y roles en Chrome. Verifica que el menú lateral y la barra superior sigan montados durante la navegación. Rechaza errores JavaScript y respuestas fallidas de Supabase. Evidencia en `browser-verification.json` y `screenshots/`.
- `npm run build`: compilación de producción Next.js.
- `npm run verify:contracts`: cobertura de relaciones y RPC referenciadas por servicios; evita omisiones obvias del esquema.

Las pruebas de base ejercitan datos ficticios y añaden organizaciones/sucursales temporales para probar aislamiento. Usar solo una instancia local dedicada; al terminar la validación inicial se restableció y sembró únicamente Casa Tahona/Yurécuaro.

## Límites

El recorrido de Chrome verifica renderizado y consultas iniciales; no opera cada botón ni todos los modales. Los escenarios de base no son una aceptación exhaustiva de las 126 funcionalidades documentadas. Los PDFs, impresión térmica y cajón requieren aceptación visual/equipo físico; WhatsApp requiere proveedor y prueba autorizada. El esquema remoto anterior no estaba accesible para una comparación exacta de triggers y funciones.

Cada cambio debe añadir evidencia enfocada en sus criterios de aceptación, sin convertir una prueba de humo en una declaración de paridad total.
