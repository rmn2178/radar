import 'server-only';
import { redirect } from 'next/navigation';
import type { SupabaseClient } from '@supabase/supabase-js';
import { isConfigured } from '@/lib/supabase/config';
import { createServiceSupabaseClient } from '@/lib/supabase/server';
import { ApiError } from '@/lib/http';
import { getAdminSession } from '@/lib/auth/session';

// Stable synthetic actor id used in activity logs and revision records.
const ADMIN_ACTOR_ID = '00000000-0000-0000-0000-000000000001';

export interface VerifiedAdmin {
  supabase: SupabaseClient;
  user: { id: string };
}

export async function getVerifiedAdmin(): Promise<VerifiedAdmin | null> {
  // Gate: must have passed the env passcode check
  const ok = await getAdminSession();
  if (!ok) return null;
  if (!isConfigured()) return null;
  // Service role client bypasses RLS — auth is handled by the HMAC cookie above
  const supabase = createServiceSupabaseClient();
  return { supabase, user: { id: ADMIN_ACTOR_ID } };
}

export async function requireAdmin(): Promise<VerifiedAdmin> {
  const admin = await getVerifiedAdmin();
  if (!admin) redirect('/admin/login');
  return admin;
}

export async function requireAdminApi(): Promise<VerifiedAdmin> {
  const admin = await getVerifiedAdmin();
  if (!admin) throw new ApiError(401, 'Sign in to continue.');
  return admin;
}
