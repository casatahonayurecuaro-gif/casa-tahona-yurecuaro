import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const usernamePattern = /^[a-z0-9][a-z0-9._-]{2,49}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const clientOptions = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };

function error(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const authorization = request.headers.get('authorization');
  const branch = Number(request.headers.get('x-branch-id'));
  if (!authorization?.startsWith('Bearer ')) return error('Inicia sesión.', 401);
  if (!Number.isSafeInteger(branch) || branch < 1) return error('Selecciona una sucursal.', 400);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publicKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !publicKey || !serviceKey) return error('El servidor aún no tiene configuradas las altas de empleados.', 503);

  const caller = createClient(url, publicKey, {
    ...clientOptions,
    global: { headers: { Authorization: authorization, 'x-branch-id': String(branch) } },
  });
  const { data: { user }, error: authError } = await caller.auth.getUser();
  if (authError || !user) return error('Tu sesión ya no es válida.', 401);
  const { data: tenant, error: accessError } = await caller.rpc('configuration_admin_tenant');
  if (accessError || !tenant) return error('Solo un administrador de la organización puede gestionar empleados.', 403);

  const values = await request.json().catch(() => null);
  if (!values || typeof values !== 'object' || Array.isArray(values)) return error('Datos de empleado no válidos.', 400);

  const readText = (key: string) => typeof values[key] === 'string' ? values[key].trim() : '';
  const id = readText('id');
  const name = readText('full_name');
  const phone = readText('phone');
  const position = readText('position');
  const username = readText('username').toLowerCase();
  const legacyEmail = readText('email').toLowerCase();
  const role = readText('role_id');
  const password = typeof values.password === 'string' ? values.password : '';
  const branches: unknown = values.branch_ids;
  const active = values.active;
  const create = !id;
  if ((id && !uuid.test(id)) || !uuid.test(role) || !name || name.length > 120 || phone.length > 40
      || position.length > 100 || !Array.isArray(branches) || branches.length < 1 || branches.length > 200
      || !branches.every(item => Number.isSafeInteger(item) && item > 0) || typeof active !== 'boolean') {
    return error('Completa los datos, el rol y las sucursales del empleado.', 400);
  }
  if (username && !usernamePattern.test(username) && !(id && username.length <= 254 && emailPattern.test(username))) {
    return error('El usuario debe tener de 3 a 50 caracteres y usar letras, números, puntos, guiones o guiones bajos.', 400);
  }
  if (create && !username && (!emailPattern.test(legacyEmail) || legacyEmail.length > 254)) {
    return error('Ingresa un usuario para la nueva cuenta.', 400);
  }
  if (create && (password.length < 10 || password.length > 72)) {
    return error('Ingresa una contraseña inicial de 10 a 72 caracteres.', 400);
  }

  const admin = createClient(url, serviceKey, clientOptions);
  let employeeId = id;
  if (create) {
    const email = username ? `empleado-${crypto.randomUUID()}@usuarios.casa-tahona.local` : legacyEmail;
    const { data, error: createError } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name } });
    if (createError || !data.user) {
      return error(createError?.code === 'email_exists' ? 'Ya existe una cuenta con esos datos.' : 'No se pudo crear la cuenta. Revisa el usuario y la contraseña.', 400);
    }
    employeeId = data.user.id;
  }

  const { error: saveError } = await admin.rpc('save_configuration_employee_with_username', {
    p_actor: user.id, p_branch: branch, p_user: employeeId, p_create: create,
    p_name: name, p_phone: phone, p_position: position, p_role: role,
    p_branches: [...new Set(branches)], p_active: active, p_username: username || null,
  });
  if (saveError) {
    if (create) {
      const { error: cleanupError } = await admin.auth.admin.deleteUser(employeeId);
      if (cleanupError) console.error('No se pudo compensar el alta de empleado', cleanupError.code);
    }
    if (saveError.code === '23505') return error('Ese usuario ya existe. Elige otro nombre de usuario.', 409);
    if (saveError.code === '42501') return error('El empleado, rol o sucursal no pertenece a esta organización.', 403);
    return error('No se registraron los cambios del empleado. Revisa sus datos y sucursales.', 400);
  }

  return NextResponse.json({ id: employeeId }, { status: create ? 201 : 200 });
}
