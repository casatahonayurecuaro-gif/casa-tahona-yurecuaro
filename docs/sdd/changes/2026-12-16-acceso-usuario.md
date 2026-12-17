# Acceso mediante nombre de usuario

Estado verificado localmente y aplicado en Supabase local y de nube.

CT-09.01. El administrador principal utiliza el alias numérico y la contraseña indicados por el cliente. La cuenta y sus membresías se conservan. La pantalla acepta el alias además del correo.

La API de acceso busca un perfil activo por username, autentica la contraseña con Supabase y devuelve la sesión solo al autenticarse. Los fallos de usuario y contraseña reciben un mensaje común. El cliente instala la sesión mediante el SDK. La verificación de contraseña de operaciones usa la misma lógica de acceso.

La aceptación comprende acceso con alias, rechazo de contraseña incorrecta y persistencia de la sesión al navegar. Los valores de las credenciales se guardan en archivos locales excluidos del repositorio.

La migración 18 agrega una consulta de alias disponible para service_role. Los alias ambiguos o perfiles inactivos no producen una cuenta de acceso.

La migración se aplicó en las dos bases y las credenciales de la cuenta principal se actualizaron mediante Supabase Auth. La prueba de Chrome confirmó acceso por alias, navegación a Configuración y persistencia al recargar. La API rechazó alias inexistente y contraseña incorrecta con el mismo mensaje. Pasaron la compilación, las 32 pruebas existentes y la verificación de contratos.
