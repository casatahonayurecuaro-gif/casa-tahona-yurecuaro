# Despliegue en Cloudflare Workers

Estado verificado localmente. Publicación remota pendiente de confirmación desde Cloudflare.

## Requisitos afectados

CT-09.01 y CT-12.03. La autenticación y el alta de empleados deben ejecutarse con las variables del entorno publicado.

## Aceptación

El proyecto genera un Worker OpenNext con nombre casa-tahona-yurecuaro y su enlace WORKER_SELF_REFERENCE apunta a ese mismo servicio. El despliegue usa configuración y dependencias versionadas. Las variables públicas se proporcionan al compilar y las variables del servidor se configuran en Cloudflare. La prueba local del Worker valida la pantalla de acceso y la ruta de empleados.

## Implementación

Se incorporan Wrangler y OpenNext con versiones fijadas, configuración del Worker, comandos de compilación y despliegue y exclusiones de archivos locales. Las variables configuradas desde el panel se conservan durante el despliegue.

## Evidencia

- `npm run build:cloudflare` generó el paquete OpenNext usando Next.js 16.5.1 y el adaptador 1.21.0.
- La previsualización Wrangler mostró `WORKER_SELF_REFERENCE (casa-tahona-yurecuaro)` conectado.
- Chrome abrió una sesión existente y navegó al módulo Configuración dentro del Worker local.
- La API de empleados autenticó al administrador y devolvió HTTP 400 para un formulario vacío, validando las variables del servidor.
- Las 32 pruebas existentes y la verificación de contratos pasaron.
- El instalador reporta cuatro alertas moderadas transitivas en la herramienta de compilación OpenNext, relacionadas con Terser y mapas de código fuente. Se conserva la versión del adaptador que completó la compilación en Cloudflare.

## Corrección del comando de publicación

El intento remoto del 15 de diciembre terminó con `Unknown argument: build` al pasar `--no-build` a Wrangler desde OpenNext. Se retira esa opción y el comando personalizado de compilación de Wrangler. Workers Builds ejecuta `npm run build:cloudflare` y después `npm run deploy`. La aceptación incluye ejecutar el comando de publicación con `--dry-run` y confirmar que genera el paquete sin subirlo.

La verificación `npm run deploy -- --dry-run` terminó con código 0 en Wrangler 4.173.1, empaquetó el Worker y mostró el enlace correcto a `casa-tahona-yurecuaro`.

## Valores públicos de producción

CT-09.01 y CT-12.03. La versión publicada seguía usando una clave distinta de la clave anon verificada con Supabase. La URL y la clave anon públicas de producción se guardan en `wrangler.jsonc`. El comando de compilación lee esos mismos valores y los proporciona a OpenNext. La aceptación comprueba que la clave compilada coincide con la configurada en el Worker y que el acceso del administrador y la API de empleados funcionan desde el sitio publicado.

La compilación local incorporó exactamente la clave anon validada en Supabase. `npm run deploy -- --dry-run` confirmó los mismos dos valores públicos como variables del Worker.
