import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createServiceSupabaseClient } from '@/lib/supabase/server';
import { adminLoginEmail, adminSessionSecret } from '@/lib/supabase/config';
import { ApiError } from '@/lib/http';

export const SESSION_COOKIE = 'radar_admin_session';
const SESSION_TTL_SECONDS = 8 * 60 * 60;

export interface VerifiedAdmin {
  supabase: SupabaseClient;
  // Application-level admin: there is no Supabase Auth user, so activity and
  // ownership columns that reference auth.users are written as null.
  user: { id: string | null; email: string };
}

function sign(value: string): string {
  return createHmac('sha256', adminSessionSecret()).update(value).digest('hex');
}

export function createSessionToken(now = Date.now()): string {
  const expires = now + SESSION_TTL_SECONDS * 1000;
  return `${expires}.${sign(String(expires))}`;
}

export function verifySessionToken(token: string | undefined, now = Date.now()): boolean {
  if (!token) return false;
  const [expiresRaw, signature] = token.split('.');
  if (!expiresRaw || !signature) return false;
  const expires = Number(expiresRaw);
  if (!Number.isFinite(expires) || expires < now) return false;
  const expected = sign(expiresRaw);
  const a = Buffer.from(signature, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function getVerifiedAdmin(): Promise<VerifiedAdmin | null> {
  const store = await cookies();
  if (!verifySessionToken(store.get(SESSION_COOKIE)?.value)) return null;
  return {
    supabase: createServiceSupabaseClient(),
    user: { id: null, email: adminLoginEmail() },
  };
}

export async function requireAdmin(): Promise<VerifiedAdmin> {
  const admin = await getVerifiedAdmin();
  if (!admin) redirect('/admin/login');
  return admin;
}

// Route-handler variant: returns 401 semantics instead of a redirect.
export async function requireAdminApi(): Promise<VerifiedAdmin> {
  const admin = await getVerifiedAdmin();
  if (!admin) throw new ApiError(401, 'Sign in to continue.');
  return admin;
}
