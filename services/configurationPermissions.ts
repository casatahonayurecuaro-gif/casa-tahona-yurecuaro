export const permissionGroups = [
  { module: 'ventas', path: '/vinos/ventas', label: 'Caja / Venta', actions: [
    ['view', 'Consultar'], ['cash', 'Abrir y cerrar caja'], ['sell', 'Registrar ventas'], ['edit', 'Cambiar tipo de pago'], ['cancel', 'Cancelar ventas'],
  ] },
  { module: 'compras', path: '/vinos/compras', label: 'Compras / Entradas', actions: [
    ['view', 'Consultar'], ['create', 'Registrar entradas'], ['edit', 'Editar compras'], ['cancel', 'Cancelar compras'], ['suppliers', 'Administrar proveedores'],
  ] },
  { module: 'productos', path: '/vinos/productos', label: 'Productos', actions: [
    ['view', 'Consultar'], ['catalog', 'Administrar catálogo y unidades'], ['stock', 'Ajustar existencias'], ['cost', 'Ajustar costo de compra'],
  ] },
  { module: 'consumo', path: '/vinos/consumo', label: 'Consumo', actions: [
    ['view', 'Consultar'], ['manage', 'Registrar, ajustar, liquidar y cancelar'],
  ] },
  { module: 'inventario', path: '/vinos/inventario', label: 'Inventario físico', actions: [
    ['view', 'Consultar'], ['manage', 'Crear, editar y capturar conteos'], ['delete', 'Eliminar inventarios'],
  ] },
  { module: 'clientes', path: '/vinos/clientes', label: 'Clientes', actions: [
    ['view', 'Consultar'], ['manage', 'Editar datos, crédito, saldo y documentos'],
  ] },
  { module: 'reportes', path: '/vinos/reportes', label: 'Reportes / CRM', actions: [['view', 'Consultar e imprimir']] },
  { module: 'corte', path: '/vinos/corte-personalizado', label: 'Corte personalizado', actions: [['view', 'Generar e imprimir']] },
  { module: 'campanas', path: '/vinos/campanas', label: 'Campañas', actions: [
    ['view', 'Consultar'], ['manage', 'Crear y editar campañas'], ['send', 'Enviar campañas y registrar promociones'],
  ] },
  { module: 'auditorias', path: '/vinos/auditorias', label: 'Auditorías', actions: [['view', 'Consultar']] },
] as const;

export function allowsOperation(
  user: { permissions?: readonly string[]; configurationRole?: boolean },
  permission: string,
) {
  return !user.configurationRole || user.permissions?.includes(permission) === true;
}
