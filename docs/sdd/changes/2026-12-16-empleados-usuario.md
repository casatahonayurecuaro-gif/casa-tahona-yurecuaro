# Alta de empleados mediante usuario

Estado verificado localmente y aplicado en Supabase local y de nube.

CT-12.03 y CT-09.01. El formulario solicita un usuario único y contraseña inicial. La tabla sustituye Contacto por Usuario. El perfil conserva los datos personales y las asignaciones de acceso.

La migración agrega una operación transaccional de asignación de usuario que reutiliza la gestión de empleados existente, impone unicidad del alias y devuelve el usuario en las consultas de configuración y permisos efectivos. El servidor crea la identidad técnica de Supabase Auth sin solicitar un correo. Se admite el formato anterior de altas por correo para los clientes existentes.

La aceptación comprende alta y acceso por usuario, edición del alias, rechazo de duplicados concurrentes, baja y reactivación y conservación de cuentas creadas antes del cambio.

La integración verificó altas sin correo, acceso por alias, edición del usuario, duplicados secuenciales y concurrentes, compatibilidad de solicitudes anteriores por correo, bajas y reactivaciones. Chrome completó un alta real en una organización temporal local y confirmó la ausencia del campo correo y la columna Contacto. Las cuentas y organizaciones temporales se limpiaron. Pasaron la compilación, las 32 pruebas existentes y la verificación de contratos.
