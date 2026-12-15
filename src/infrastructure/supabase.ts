import { createClient } from '@supabase/supabase-js';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const isConfigured = Boolean(url && key);
let branchId: number | null = null;
export const setActiveBranch = (id: number | null) => { branchId = id; };
export const getActiveBranch = () => {
  if (!branchId) throw new Error('Selecciona una sucursal autorizada.');
  return branchId;
};
export const supabase = createClient(url || 'http://127.0.0.1:54321', key || 'local-unconfigured', {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: 'casa-tahona-auth' },
  global: { fetch: (input, init) => {
    const headers = new Headers(init?.headers);
    if (branchId) headers.set('x-branch-id', String(branchId));
    return fetch(input, { ...init, headers });
  } },
});
export function requireConfiguration() { if (!isConfigured) throw new Error('Configura el nuevo proyecto Supabase en .env.local.'); }
