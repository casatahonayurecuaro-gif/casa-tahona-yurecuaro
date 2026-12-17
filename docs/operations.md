# Operación local y paso a nube

## Instancia dedicada

Proyecto Docker Supabase: `casa-tahona`. API `http://127.0.0.1:56321`, PostgreSQL `56322`, Studio `http://127.0.0.1:56323`, correo local `56324`. Next.js usa `http://localhost:3100`. No se usan los puertos 543xx de las otras instancias del equipo.

```bash
npm ci
npm run supabase:start
npm run local:configure
npm run local:seed
npm run dev
```

`local:configure` obtiene claves de la instancia local y crea `.env.local` y `.env.test.local` con permisos 0600. `local:seed` crea el administrador y datos ficticios y guarda correo/contraseña generada en `.local-access.json`, excluido de Git. Los tres archivos son locales; no publicarlos. La contraseña se puede consultar con `npm run local:access`.

Para detener solo esta instancia, ejecutar `npm run supabase:stop` desde esta carpeta. Docker preserva sus volúmenes salvo que se solicite lo contrario. No detener ni reiniciar otros proyectos.

## Reinicializar datos de prueba

El siguiente comando elimina exclusivamente los datos de la instancia local de este proyecto. No ejecutarlo si ya contiene datos operativos que deban conservarse.

```bash
npx supabase db reset --local --yes
npm run local:configure
npm run local:seed
```

Los archivos de `supabase/legacy/` son referencias del original, NO se ejecutan. Solo se aplican los archivos ordenados de `supabase/migrations/`. `seed.sql` crea únicamente organización y sucursal; el seed de ejemplo por SDK está limitado a localhost.

## Servidor de aplicación persistente (Docker)

La aplicación quedó levantada con `docker compose up -d`. Usa la compilación local y escucha en el puerto 3100; la política `unless-stopped` permite reiniciarla con Docker. El código se monta en modo solo lectura. Para desarrollar con `npm run dev`, detener antes únicamente este contenedor con `docker compose stop web`.

Después de cambiar código: detener `web`, ejecutar `npm run build` y volver a levantarlo. El montaje de `node_modules` usa las dependencias instaladas en este equipo Linux; el archivo Compose es para desarrollo/aceptación local, no una imagen de despliegue portable. En nube construir la app con su configuración de entorno del destino.

## Administrar sucursales y empleados

En **Sistema → Configuración**, el administrador puede crear una sucursal, cambiar sus datos, ocultarla y reactivarla. Al crearla, los administradores de la organización reciben acceso y pueden comenzar a cargar los catálogos de esa sucursal desde la aplicación.

Para habilitar a un empleado, primero crea un rol con los permisos necesarios. Después usa **Empleados → Nuevo empleado** para registrar su usuario, contraseña inicial, datos personales y sucursales. La baja revoca sus accesos y conserva el historial.

El primer administrador de una organización se provisiona mediante Supabase Auth y una membresía activa `admin` con permisos `['*']`. El alta de los demás empleados utiliza la clave `SUPABASE_SERVICE_ROLE_KEY` en el servidor Next.js.

## Nube cuando se proporcionen las credenciales

1. Usar un proyecto Supabase nuevo y vacío. Guardar/exportar respaldo antes de aplicar migraciones sobre un proyecto con datos.
2. Fijar el `project-ref` explícito y revisar `supabase db push --dry-run` contra ese destino. No enlazar nunca el proyecto original de LOPAR/VINOS.
3. Aplicar todas las migraciones de `supabase/migrations/` en orden; el esquema y las políticas están versionados.
4. Crear Casa Tahona/Yurécuaro desde `seed.sql` solo si no existen y provisionar el administrador. No ejecutar el seed de demostración en nube.
5. Desplegar `whatsapp-send`; configurar `ULTRAMSG_INSTANCE_ID` y `ULTRAMSG_TOKEN` en Supabase Secrets cuando se autoricen mensajes reales. Sin proveedor, devuelve errores explícitos sin enviar.
6. Configurar URL de sitio y redirects de Auth para el dominio Next.js, SMTP de producción y política de contraseñas/rate limits. El checkbox heredado de la interfaz no es un CAPTCHA real y no sustituye estas protecciones.
7. Definir `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`/clave publicable en el hosting de Next.js. Añadir `SUPABASE_SERVICE_ROLE_KEY` como secreto de servidor para el alta de empleados. Recompilar y publicar.
8. Validar RLS, dos organizaciones aisladas y los flujos de aceptación. Restaurar/conciliar datos reales solo cuando exista exportación autorizada.
9. Probar impresora QZ Tray/cajón y PDFs; configurar el dispositivo real. El cierre automático ocurre al consultar/operar caja; si se necesita ejecución puntual sin usuarios conectados, agregar un scheduler bajo una especificación nueva.

La migración de datos históricos, archivos externos y usuarios del sistema anterior es una operación distinta de publicar el código y no está ejecutada.

## Cloudflare Workers

El Worker se llama `casa-tahona-yurecuaro`. `wrangler.jsonc` fija ese nombre y el mismo servicio en `WORKER_SELF_REFERENCE`. OpenNext genera `.open-next/worker.js` y los recursos estáticos. Los archivos `.dev.vars`, `.wrangler/` y `.open-next/` quedan excluidos del repositorio.

En Workers Builds usa `npm run build:cloudflare` como build command y `npm run deploy` como deploy command. El primer paso genera el paquete OpenNext y el segundo publica ese paquete. Para validar el comando de publicación localmente, ejecuta `npm run deploy -- --dry-run` después de compilar.

La URL y la clave anon públicas del proyecto Supabase remoto se mantienen en `wrangler.jsonc → vars`. El comando `build:cloudflare` usa esos valores durante la compilación y Wrangler los aplica al servidor. Para cambiar de proyecto, actualiza ambos valores allí y despliega. En Settings → Variables and Secrets configura `SUPABASE_SERVICE_ROLE_KEY` como secreto del servidor para el mismo proyecto.

La configuración habilita la URL `workers.dev`. Si el panel sigue mostrando la URL deshabilitada después del despliegue, se habilita en Settings → Domains & Routes. La URL concreta depende del subdominio de la cuenta Cloudflare.

Para probar Workers localmente, ejecuta `npm run preview`. Se verificó la sesión en Chrome, navegación a Configuración y validación autenticada de la API de empleados con Supabase Docker. La verificación del sitio publicado requiere acceso a su URL y sus variables de producción.

Referencias del adaptador y de sus variables en [OpenNext](https://opennext.js.org/cloudflare/get-started) y [variables de entorno](https://opennext.js.org/cloudflare/howtos/env-vars).

## Activación de la base de nube

El 15 de diciembre se aplicaron las 17 migraciones de este proyecto al Supabase `nubpemwemuwmcbvergmm`, se crearon Casa Tahona y Yurécuaro y se provisionó la cuenta administradora solicitada. La comprobación posterior del historial de migraciones indicó que la base estaba actualizada. La conexión PostgreSQL usa el Session pooler por IPv4. Las credenciales administrativas están en archivos locales excluidos de Git.
