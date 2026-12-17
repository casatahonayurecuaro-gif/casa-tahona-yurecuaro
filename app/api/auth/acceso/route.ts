import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };

function reply(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  const values = await request.json().catch(() => null);
  const identifier = typeof values?.identifier === 'string' ? values.identifier.trim() : '';
  const password = typeof values?.password === 'string' ? values.password : '';
  if (!identifier || identifier.length > 254 || !password || password.length > 256) {
    return reply({ error: 'Usuario o contraseña incorrectos.' }, 401);
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publicKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !publicKey || !serviceKey) {
    return reply({ error: 'El acceso por usuario está pendiente de configuración.' }, 503);
  }

  const admin = createClient(url, serviceKey, options);
  const { data: email, error: lookupError } = await admin.rpc('login_email_for_username', { p_username: identifier });
  if (lookupError) {
    return reply({ error: 'No se pudo verificar el usuario. Revisa la configuración del servidor.' }, 503);
  }
  if (!email) {
    return reply({ error: 'Usuario o contraseña incorrectos.' }, 401);
  }

  const client = createClient(url, publicKey, options);
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error || !data.session) {
    return reply({ error: 'Usuario o contraseña incorrectos.' }, 401);
  }
  return reply({ session: { access_token: data.session.access_token, refresh_token: data.session.refresh_token } });
}
