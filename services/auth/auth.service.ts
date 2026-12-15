import { createClient } from '@supabase/supabase-js';
import { supabase, requireConfiguration } from '../../src/infrastructure/supabase';
export const authService = {
  async signIn(identifier: string, password: string) {
    requireConfiguration();
    const { data, error } = await supabase.auth.signInWithPassword({ email: identifier.trim(), password });
    if (error) throw error;
    return data;
  },
  async verifyPasswordForUser(identifier: string, password: string, expectedUserId: string) {
    requireConfiguration();
    const isolated = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
    try {
      const { data, error } = await isolated.auth.signInWithPassword({ email: identifier.trim(), password });
      if (error) return false;
      return data.user?.id === expectedUserId;
    } finally { await isolated.auth.signOut({ scope: 'local' }); }
  },
  async signOut() { const {error} = await supabase.auth.signOut(); if (error) throw error; },
};
