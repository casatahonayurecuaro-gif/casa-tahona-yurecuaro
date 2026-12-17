import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { supabase, requireConfiguration } from '../../src/infrastructure/supabase';
async function signInWithIdentifier(client: SupabaseClient, identifier: string, password: string) {
  const value = identifier.trim();
  if (value.includes('@')) {
    return client.auth.signInWithPassword({ email: value, password });
  }

  const response = await fetch('/api/auth/acceso', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: value, password }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'No se pudo iniciar sesión.');
  return client.auth.setSession(result.session);
}

export const authService = {
  async signIn(identifier: string, password: string) {
    requireConfiguration();
    const { data, error } = await signInWithIdentifier(supabase, identifier, password);
    if (error) throw error;
    return data;
  },
  async verifyPasswordForUser(identifier: string, password: string, expectedUserId: string) {
    requireConfiguration();
    const isolated = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
    try {
      const { data, error } = await signInWithIdentifier(isolated, identifier, password);
      if (error) return false;
      return data.user?.id === expectedUserId;
    } catch {
      return false;
    } finally { await isolated.auth.signOut({ scope: 'local' }); }
  },
  async signOut() { const {error} = await supabase.auth.signOut(); if (error) throw error; },
};
