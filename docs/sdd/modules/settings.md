# CT-12 Configuración

- CT-12.01. El administrador de Casa Tahona puede crear una sucursal con código único, cambiar nombre y dirección, ocultarla y reactivarla. Ocultarla retira acceso operativo y conserva el historial. Se protege la última sucursal administrativa activa.
- CT-12.02. Los roles personalizados combinan permisos de consulta y operación por funcionalidad. Cambiar el rol actualiza los permisos efectivos de sus empleados. La administración de Configuración se reserva al rol de administrador existente.
- CT-12.03. Un administrador puede dar de alta empleados con nombre, usuario único, contraseña inicial, teléfono y puesto, asignarles un rol y elegir sus sucursales. Puede editar sus datos, reasignar accesos, dar de baja y reactivar. La baja revoca acceso operativo también para sesiones abiertas.
- CT-12.04. Los cambios se registran con administrador, fecha, acción e identificador. Las operaciones administrativas están autorizadas en la base y acotadas a la organización activa. La clave que crea cuentas solo existe en el servidor.

## Aceptación

Una sucursal nueva aparece en el selector. Al ocultarla queda en Configuración y desaparece del selector. Un empleado con un permiso de consulta puede entrar y leer lo permitido pero sus escrituras se rechazan desde la API. Asignar otro rol y darlo de baja surte efecto en la base aun con el mismo token de sesión. Una cuenta de otra organización no puede listar o modificar la configuración.

## Reglas operativas

- La sucursal seleccionada se cambia en el menú superior antes de ocultarla. La aplicación conserva la sucursal oculta en Configuración para poder reactivarla.
- Los permisos de operación incluyen la consulta del módulo. El rol administrador del sistema conserva el acceso a Configuración. Un rol asignado se elimina después de reasignar a sus empleados.
- El acceso de empleados se crea con usuario y contraseña. El usuario puede editarse y debe ser único en el sistema. El listado muestra Empleado, Usuario, Rol, Sucursales, Estado y Acciones. Nombre, teléfono, puesto, rol, sucursales y estado se pueden actualizar después.
- Actividad muestra los últimos 40 cambios de la organización, con fecha, administrador, elemento y acción.

## Contratos y pruebas

`configuration_snapshot` devuelve sucursales, roles, empleados y actividad para la organización activa. `configuration_effective_permissions` devuelve las asignaciones vigentes de la cuenta conectada. `/api/configuracion/empleados` verifica la sesión y el permiso de administrador antes de usar Supabase Auth. `npm run test:configuration` valida las operaciones y el aislamiento con organizaciones temporales. `npm run test:browser` ejercita la navegación, las cuatro secciones y la validación de sucursales y permisos.
