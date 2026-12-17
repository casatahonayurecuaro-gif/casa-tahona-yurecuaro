import { getActiveBranch, supabase } from '../src/infrastructure/supabase';

export type ConfigurationBranch = {
  id: number; name: string; code: string; address: string; is_active: boolean;
};
export type ConfigurationRole = {
  id: string; name: string; description: string; permissions: string[];
};
export type ConfigurationEmployee = {
  user_id: string; full_name: string; username: string; email?: string; phone: string; position: string;
  role_id: string; branch_ids: number[]; active: boolean;
};
export type ConfigurationSnapshot = {
  branches: ConfigurationBranch[];
  roles: ConfigurationRole[];
  employees: ConfigurationEmployee[];
  activity: { id: number; entity: string; target_id: string; action: string; actor_name: string; created_at: string }[];
};

function checked<T>(result: { data: T; error: {message: string; code?: string} | null }): T {
  if (result.error) {
    throw new Error(result.error.code === '23505' ? 'Ya existe un registro con ese nombre o código.' : result.error.message);
  }
  return result.data;
}

export async function getConfiguration() {
  return checked(await supabase.rpc('configuration_snapshot')) as ConfigurationSnapshot;
}

export async function saveBranch(branch: Omit<ConfigurationBranch, 'id'> & { id?: number }) {
  return checked(await supabase.rpc('save_configuration_branch', {
    p_id: branch.id ?? null, p_name: branch.name, p_code: branch.code,
    p_address: branch.address, p_active: branch.is_active,
  }));
}

export async function saveRole(role: Omit<ConfigurationRole, 'id'> & { id?: string }) {
  return checked(await supabase.rpc('save_configuration_role', {
    p_id: role.id ?? null, p_name: role.name, p_description: role.description, p_permissions: role.permissions,
  }));
}

export async function deleteRole(id: string) {
  return checked(await supabase.rpc('delete_configuration_role', { p_id: id }));
}

export async function saveEmployee(values: Omit<ConfigurationEmployee, 'user_id'> & { id?: string; password?: string }) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Inicia sesión para gestionar empleados.');
  const response = await fetch('/api/configuracion/empleados', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
      'x-branch-id': String(getActiveBranch()),
    },
    body: JSON.stringify(values),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? 'No se pudo guardar el empleado.');
}
