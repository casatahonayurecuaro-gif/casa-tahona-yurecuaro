import { createClient } from '@supabase/supabase-js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomBytes, randomUUID } from 'node:crypto';

const env = Object.fromEntries(readFileSync('.env.test.local', 'utf8').trim().split('\n').map(line => [
  line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1),
]));
const url = env.SUPABASE_URL;
assert.equal(new URL(url).hostname, '127.0.0.1', 'Solo Supabase local');
const auth = { persistSession: false, autoRefreshToken: false };
const root = createClient(url, env.SUPABASE_SERVICE_ROLE_KEY, { auth });
const sandbox = randomBytes(5).toString('hex');
const createdUsers = [];
const tenants = [];
const branches = [];
const ok = response => {
  if (response.error) throw new Error(response.error.message);
  return response.data;
};
async function expectDenied(request) {
  assert.equal((await request).error?.code, '42501');
}

async function organization(label) {
  const tenant = ok(await root.from('tenants').insert({ name: `Prueba ${label} ${sandbox}` }).select('id').single()).id;
  tenants.push(tenant);
  const branch = ok(await root.from('branches').insert({ tenant_id: tenant, code: 'PT-01', name: label }).select('id').single()).id;
  branches.push(branch);
  return { tenant, branch };
}
function browserClient(branch, jwt) {
  return createClient(url, env.SUPABASE_ANON_KEY, {
    auth, global: { headers: { 'x-branch-id': String(branch), ...(jwt ? { Authorization: `Bearer ${jwt}` } : {}) } },
  });
}

try {
  const home = await organization('Organización de prueba');
  const other = await organization('Otra organización');
  const email = `admin-${sandbox}@casa-tahona.local`;
  const password = randomBytes(18).toString('base64url') + 'A1!';
  const adminId = ok(await root.auth.admin.createUser({ email, password, email_confirm: true })).user.id;
  createdUsers.push(adminId);
  ok(await root.from('branch_memberships').insert({ user_id: adminId, branch_id: home.branch, role: 'admin', permissions: ['*'] }));
  const admin = browserClient(home.branch);
  const login = ok(await admin.auth.signInWithPassword({ email, password }));
  const token = login.session.access_token;
  const createBranch = {
    p_id: null, p_name: 'Nueva sucursal', p_code: 'PT-02', p_address: 'Centro', p_active: true,
  };
  const branchId = ok(await admin.rpc('save_configuration_branch', createBranch));
  branches.push(branchId);
  ok(await admin.rpc('save_configuration_branch', { ...createBranch, p_id: branchId, p_name: 'Sucursal renombrada' }));
  let snapshot = ok(await admin.rpc('configuration_snapshot'));
  assert.equal(snapshot.branches.find(branch => branch.id === branchId).name, 'Sucursal renombrada');
  assert.ok(!snapshot.branches.some(branch => branch.id === other.branch));
  assert.ok((await admin.rpc('save_configuration_branch', { ...createBranch, p_id: other.branch })).error);
  assert.ok((await admin.rpc('save_configuration_branch', { ...createBranch, p_id: home.branch, p_active: false })).error);
  ok(await admin.rpc('save_configuration_branch', { ...createBranch, p_id: branchId, p_active: false }));
  assert.ok(!ok(await admin.rpc('configuration_effective_permissions')).some(row => row.branch_id === branchId));
  ok(await admin.rpc('save_configuration_branch', { ...createBranch, p_id: branchId, p_active: true }));
  assert.ok(ok(await admin.rpc('configuration_effective_permissions')).some(row => row.branch_id === branchId));
  const alternateAdmin = browserClient(branchId, token);
  const simultaneousHides = await Promise.all([
    admin.rpc('save_configuration_branch', { ...createBranch, p_id: branchId, p_active: false }),
    alternateAdmin.rpc('save_configuration_branch', { ...createBranch, p_id: home.branch,
      p_name: 'Organización de prueba', p_code: 'PT-01', p_active: false }),
  ]);
  assert.equal(simultaneousHides.filter(response => !response.error).length, 1);
  if (simultaneousHides[0].error) {
    ok(await alternateAdmin.rpc('save_configuration_branch', { ...createBranch, p_id: home.branch,
      p_name: 'Organización de prueba', p_code: 'PT-01' }));
  } else {
    ok(await admin.rpc('save_configuration_branch', { ...createBranch, p_id: branchId }));
  }
  console.log('PASS: alta, cambio de nombre, ocultar, reactivar, aislamiento y cambios simultáneos de sucursal');

  const role = ok(await admin.rpc('save_configuration_role', {
    p_id: null, p_name: 'Consulta', p_description: 'Prueba', p_permissions: ['productos.view'],
  }));
  assert.ok((await admin.rpc('save_configuration_role', {
    p_id: null, p_name: 'Escalación inválida', p_description: '', p_permissions: ['*'],
  })).error);
  const employeeInput = {
    full_name: 'Empleado de prueba', username: `employee-${sandbox}`, password,
    phone: '1234', position: 'Operación', role_id: role, branch_ids: [branchId], active: true,
  };
  async function employeeRequest(payload, jwt = token, branch = home.branch) {
    const response = await fetch('http://127.0.0.1:3100/api/configuracion/empleados', {
      method: 'POST', headers: { Authorization: `Bearer ${jwt}`, 'x-branch-id': String(branch), 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return { status: response.status, body: await response.json() };
  }
  const created = await employeeRequest(employeeInput);
  assert.equal(created.status, 201, JSON.stringify(created.body));
  const employeeId = created.body.id;
  createdUsers.push(employeeId);
  snapshot = ok(await admin.rpc('configuration_snapshot'));
  assert.equal(snapshot.employees[0].phone, '1234');
  assert.equal(snapshot.employees[0].username, employeeInput.username);
  const authEmail = ok(await root.auth.admin.getUserById(employeeId)).user.email;
  const employee = browserClient(branchId);
  const employeeLogin = ok(await employee.auth.signInWithPassword({ email: authEmail, password }));
  assert.ok((await employee.rpc('configuration_snapshot')).error);
  assert.equal((await employeeRequest(employeeInput, employeeLogin.session.access_token, branchId)).status, 403);
  assert.equal((await employeeRequest({ ...employeeInput, id: employeeId, branch_ids: [other.branch] })).status, 403);
  assert.ok((await admin.rpc('delete_configuration_role', { p_id: role })).error);
  console.log('PASS: roles, alta real de Auth y bloqueo de administración para empleados');
  async function usernameLogin(username) {
    const response = await fetch('http://127.0.0.1:3100/api/auth/acceso', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: username, password }),
    });
    return { status: response.status, body: await response.json() };
  }
  assert.equal((await usernameLogin(employeeInput.username.toUpperCase())).status, 200);
  const beforeDuplicate = ok(await root.auth.admin.listUsers({ page: 1, perPage: 1000 })).users.length;
  assert.equal((await employeeRequest(employeeInput)).status, 409);
  assert.equal(ok(await root.auth.admin.listUsers({ page: 1, perPage: 1000 })).users.length, beforeDuplicate);
  assert.equal((await employeeRequest({ ...employeeInput, username: 'usuario inválido' })).status, 400);
  const renamed = 'renamed-' + sandbox;
  assert.equal((await employeeRequest({ ...employeeInput, id: employeeId, username: renamed })).status, 200);
  assert.equal((await usernameLogin(employeeInput.username)).status, 401);
  assert.equal((await usernameLogin(renamed)).status, 200);
  employeeInput.username = renamed;

  const simultaneous = await Promise.all([
    employeeRequest({ ...employeeInput, username: 'race-' + sandbox }),
    employeeRequest({ ...employeeInput, username: 'race-' + sandbox }),
  ]);
  for (const response of simultaneous) {
    if (response.status === 201) createdUsers.push(response.body.id);
  }
  assert.deepEqual(simultaneous.map(response => response.status).sort(), [201, 409]);

  const legacyInput = { ...employeeInput, email: 'legacy-' + sandbox + '@casa-tahona.local' };
  delete legacyInput.username;
  const legacy = await employeeRequest(legacyInput);
  assert.equal(legacy.status, 201, JSON.stringify(legacy.body));
  createdUsers.push(legacy.body.id);
  assert.equal((await employeeRequest({ ...legacyInput, id: legacy.body.id, phone: '4321' })).status, 200);
  snapshot = ok(await admin.rpc('configuration_snapshot'));
  assert.equal(snapshot.employees.find(employee => employee.user_id === legacy.body.id).username, legacyInput.email);
  assert.equal((await usernameLogin(legacyInput.email)).status, 200);
  console.log('PASS: alta sin correo, acceso, edición del usuario, duplicados concurrentes y compatibilidad anterior');


  const scope = { tenant_id: home.tenant, scope_branch_id: branchId };
  const product = ok(await root.from('products').insert({ ...scope, sku: 'PRUEBA', name: 'Producto' }).select('id').single()).id;
  ok(await root.from('product_stocks').insert({ ...scope, branch_id: branchId, product_id: product, qty: 0 }));
  assert.equal(ok(await employee.from('products').select('name')).length, 1);
  assert.ok((await employee.from('categories').insert({ name: 'Sin permiso' })).error);
  assert.ok((await employee.rpc('adjust_product_stock', { p_branch_id: branchId, p_product_id: product, p_new_qty: 5, p_reason: 'Prueba' })).error);
  ok(await admin.rpc('save_configuration_role', { p_id: role, p_name: 'Consulta y stock', p_description: '', p_permissions: ['productos.stock'] }));
  ok(await employee.rpc('adjust_product_stock', { p_branch_id: branchId, p_product_id: product, p_new_qty: 5, p_reason: 'Prueba autorizada' }));
  assert.equal(ok(await employee.from('product_stocks').select('qty').single()).qty, 5);
  assert.ok((await employee.from('categories').insert({ name: 'Proveedor ajeno al ajuste' })).error);
  assert.ok((await employee.rpc('adjust_product_stock', { p_branch_id: other.branch, p_product_id: product, p_new_qty: 6, p_reason: 'Fuera de ámbito' })).error);
  const revoked = await employeeRequest({ ...employeeInput, id: employeeId, active: false, position: 'Baja' });
  assert.equal(revoked.status, 200, JSON.stringify(revoked.body));
  assert.equal(ok(await employee.from('products').select('id')).length, 0);
  assert.ok((await employee.rpc('adjust_product_stock', { p_branch_id: branchId, p_product_id: product, p_new_qty: 6, p_reason: 'Sesión anterior' })).error);
  const reactivated = await employeeRequest({ ...employeeInput, id: employeeId, active: true });
  assert.equal(reactivated.status, 200, JSON.stringify(reactivated.body));
  assert.equal(ok(await employee.from('products').select('id')).length, 1);
  assert.ok(ok(await admin.rpc('configuration_snapshot')).activity.some(row => row.action === 'Baja'));
  console.log('PASS: lectura, permisos separados, baja con sesión abierta, reactivación y bitácora');

  const purchase = { p_input: { branch_id: branchId, items: [{ product_id: product, qty: 3, cost_per_unit: 20 }] } };
  await expectDenied(employee.rpc('create_tahona_purchase', purchase));
  ok(await admin.rpc('save_configuration_role', {
    p_id: role, p_name: 'Operación', p_description: '', p_permissions: ['compras.create', 'ventas.cash', 'ventas.sell'],
  }));
  const purchaseId = ok(await employee.rpc('create_tahona_purchase', purchase));
  assert.equal(ok(await employee.from('purchases').select('total').eq('id', purchaseId).single()).total, 60);
  assert.equal(ok(await employee.from('product_stocks').select('qty').single()).qty, 8);
  ok(await employee.from('cash_register_sessions').insert({
    branch_id: branchId, cashier_user_id: employeeId, cashier_name: employeeInput.full_name, opening_cash: 100,
  }));
  const saleId = ok(await employee.rpc('create_vinos_sale_atomic', {
    p_sale: { branch_id: branchId, payment_method: 'EFECTIVO', price_type: 'MENUDEO', subtotal: 50, total: 50, cash_received: 50 },
    p_items: [{ product_id: product, qty: 2, factor_used: 1, qty_base: 2, price_type: 'MENUDEO', unit_price: 25, line_total: 50 }],
  }));
  assert.equal(ok(await employee.from('sales').select('total').eq('id', saleId).single()).total, 50);
  assert.equal(ok(await employee.from('product_stocks').select('qty').single()).qty, 6);
  await expectDenied(employee.rpc('cancel_tahona_sale', { p_sale_id: saleId, p_reason: 'Sin permiso asignado' }));
  ok(await admin.rpc('save_configuration_role', {
    p_id: role, p_name: 'Operación y cancelación', p_description: '', p_permissions: ['ventas.cancel', 'compras.cancel'],
  }));
  ok(await employee.rpc('cancel_tahona_sale', { p_sale_id: saleId, p_reason: 'Verificación de permiso' }));
  ok(await employee.from('purchases').update({ deleted_at: new Date().toISOString(), delete_note: 'Verificación de permiso' }).eq('id', purchaseId).select('id').single());
  assert.equal(ok(await root.from('product_stocks').select('qty').eq('product_id', product).single()).qty, 5);
  console.log('PASS: compra, caja, venta, cancelaciones y reconciliación de existencias con permisos separados');

  const uom = ok(await root.from('uoms').insert({ ...scope, name: 'Pieza' }).select('id').single()).id;
  ok(await root.from('product_uoms').insert({ ...scope, product_id: product, uom_id: uom, factor_to_base: 1 }));
  const customer = ok(await root.from('customers').insert({ ...scope, branch_id: branchId, name: 'Cliente', credit_limit: 500 }).select('id').single()).id;
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Mexico_City' }).format(new Date());
  const consumption = {
    id: randomUUID(), branch_id: branchId, customer_id: customer, due_date: today, price_type: 'MENUDEO',
    items: [{ product_id: product, qty: 1, unit_price: 25 }],
  };
  await expectDenied(employee.rpc('create_vinos_consumption', { p_input: consumption }));
  ok(await admin.rpc('save_configuration_role', {
    p_id: role, p_name: 'Consumo e inventario', p_description: '', p_permissions: ['consumo.manage', 'inventario.manage'],
  }));
  ok(await employee.rpc('create_vinos_consumption', { p_input: consumption }));
  assert.equal(ok(await employee.from('product_stocks').select('qty').single()).qty, 4);
  ok(await employee.rpc('cancel_vinos_consumption', { p_id: consumption.id, p_actor_id: employeeId, p_reason: 'Prueba de salida' }));
  assert.equal(ok(await employee.from('product_stocks').select('qty').single()).qty, 5);
  const inventory = ok(await employee.from('vinos_physical_inventories').insert({
    branch_id: branchId, name: 'Inventario de prueba', business_unit: 'vinos', start_date: today, status: 'ACTIVE', is_active: true,
  }).select('id').single()).id;
  const capture = { p_inventory_id: inventory, p_items: [{ product_id: product, system_qty: 5, physical_qty: 5, counted_by: employeeId }] };
  ok(await employee.rpc('save_vinos_physical_inventory_capture', capture));
  assert.equal(ok(await employee.from('vinos_physical_inventory_items').select('physical_qty').single()).physical_qty, 5);
  assert.equal(ok(await employee.from('vinos_physical_inventories').delete().eq('id', inventory).select('id')).length, 0);
  ok(await admin.rpc('save_configuration_role', {
    p_id: role, p_name: 'Eliminar inventarios', p_description: '', p_permissions: ['inventario.delete'],
  }));
  await expectDenied(employee.rpc('save_vinos_physical_inventory_capture', capture));
  assert.equal(ok(await employee.from('vinos_physical_inventories').delete().eq('id', inventory).select('id')).length, 1);
  console.log('PASS: salidas a consumo, captura y eliminación de inventario con permisos separados');
} finally {
  // Remove only data belonging to the organizations created by this run.
  if (tenants.length) {
    for (const name of [
      'configuration_activity', 'configuration_employees', 'audit_logs', 'vinos_physical_inventory_items',
      'vinos_physical_inventories', 'vinos_consumption_movements', 'vinos_consumption_edits', 'vinos_consumption_items',
      'vinos_consumptions', 'sale_items', 'sales', 'purchase_items', 'purchases', 'cash_register_sessions',
      'product_stocks', 'product_uoms', 'products', 'uoms', 'customers',
    ]) {
      const result = await root.from(name).delete().in('tenant_id', tenants);
      if (result.error) console.error('Limpieza', name, result.error.message);
    }
    if (branches.length) ok(await root.from('branch_memberships').delete().in('branch_id', branches));
    ok(await root.from('configuration_roles').delete().in('tenant_id', tenants));
    ok(await root.from('branches').delete().in('tenant_id', tenants));
    ok(await root.from('tenants').delete().in('id', tenants));
  }
  if (createdUsers.length) {
    await root.from('app_user_business_unit_access').delete().in('user_id', createdUsers);
    await root.from('app_user_profiles').delete().in('user_id', createdUsers);
    for (const id of createdUsers) await root.auth.admin.deleteUser(id);
  }
}
