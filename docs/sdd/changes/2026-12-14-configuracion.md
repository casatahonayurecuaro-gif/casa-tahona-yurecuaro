# Configuración de Casa Tahona

Estado verificado en Supabase Docker y Chrome.

## Requisitos

CT-12.01–CT-12.04 en la [especificación de Configuración](../modules/settings.md).

## Comportamiento aceptado

El administrador gestiona desde un solo módulo las sucursales, los roles de operación y los empleados de su organización. Ocultar una sucursal conserva los datos y la retira del selector y de las consultas operativas. Cambiar permisos, reasignar sucursales o dar de baja a un empleado afecta a sus solicitudes siguientes en Supabase.

## Datos y permisos

Las migraciones 13 a 17 conservan las membresías existentes, incorporan roles y expedientes de empleados, y registran los cambios administrativos. El servidor Next.js verifica al administrador y crea las cuentas en Supabase Auth. Las RPC operativas conservan su ámbito de sucursal al verificar los nuevos permisos. El acceso a Configuración pertenece al administrador del sistema.

## Evidencia

- `npm run test:configuration` verificó altas, ocultación y reactivación, cambios simultáneos de sucursal, aislamiento entre organizaciones, revocación con sesión abierta y permisos de compra, caja, venta, consumo e inventario.
- `npm run test:browser` verificó 12 pantallas y estados de navegación. El recorrido incluye las cuatro secciones de Configuración, los modales de sucursal y rol y la persistencia del menú lateral y la barra superior.
- Una sesión de consulta de productos en Chrome mostró un único módulo, mantuvo deshabilitada el alta de productos y rechazó el acceso directo a Configuración.
- `npm test`, `npm run verify:contracts` y `npm run build` pasaron. Las organizaciones y cuentas creadas por las pruebas se eliminaron. La instancia quedó con Yurécuaro como única sucursal.
