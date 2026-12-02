import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { supabaseConfig, serviceSecretKey } from './config';

export async function createServerSupabaseClient() {
  const { url, key } = supabaseConfig();
  const store = await cookies();
  return createServerClient(url, key, {
    cookieOptions: { sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/' },
    cookies: {
      getAll: () => store.getAll(),
      setAll(values) {
        try {
          for (const { name, value, options } of values) store.set(name, value, options);
        } catch {
          // Server Components cannot set cookies. The Next proxy refreshes them.
        }
      },
    },
  });
}

// Intentionally no user cookies: public rendering can only call public snapshot RPCs.
export function createPublicSupabaseClient() {
  const { url, key } = supabaseConfig();
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
}
// Admin operations use the service key server-side only. The admin session is
// an application-level signed cookie (hardcoded credentials), not Supabase Auth,
// so writes go through this client which bypasses RLS. Keep this function
// server-only: the secret key must never reach the browser bundle.
export function createServiceSupabaseClient() {
  const { url } = supabaseConfig();
  const key = serviceSecretKey();
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
}
