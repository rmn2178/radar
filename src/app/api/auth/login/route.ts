import { cookies } from 'next/headers';
import { timingSafeEqual } from 'node:crypto';
import { adminLoginEmail, adminLoginPassword } from '@/lib/supabase/config';
import { createPublicSupabaseClient } from '@/lib/supabase/server';
import { ApiError, apiFailure, clientHash, ensureConfigured, json, readJson } from '@/lib/http';
import { createSessionToken, SESSION_COOKIE } from '@/lib/auth/require-admin';

function safeEqual(a: string, b: string): boolean {
  const bufferA = Buffer.from(a, 'utf8');
  const bufferB = Buffer.from(b, 'utf8');
  if (bufferA.length !== bufferB.length) {
    // Compare against self to keep constant timing, then fail.
    timingSafeEqual(bufferA, bufferA);
    return false;
  }
  return timingSafeEqual(bufferA, bufferB);
}

export async function POST(request: Request) {
  try {
    ensureConfigured();
    const body = await readJson(request) as { email?: unknown; passcode?: unknown } | null;
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const passcode = typeof body?.passcode === 'string' ? body.passcode : '';
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError(400, 'Enter your administrator email.');
    if (!passcode || passcode.length > 200) throw new ApiError(400, 'Enter your administrator password.');

    // Persistent, anonymised brute-force protection (same mechanism as contact form).
    const secret = process.env.RADAR_RATE_LIMIT_SECRET ?? 'radar-local-rate-limit';
    const supabase = createPublicSupabaseClient();
    const { data: allowed, error: limitError } = await supabase.rpc('check_rate_limit', {
      p_key: `login:${clientHash(request, secret)}`, p_max: 10, p_window_seconds: 900,
    });
    if (!limitError && allowed === false) throw new ApiError(429, 'Too many sign-in attempts. Please wait a few minutes and try again.');

    let expectedEmail: string;
    let expectedPassword: string;
    try {
      expectedEmail = adminLoginEmail();
      expectedPassword = adminLoginPassword();
    } catch {
      throw new ApiError(503, 'Admin sign-in is not configured. Set RADAR_ADMIN_LOGIN_EMAIL and RADAR_ADMIN_LOGIN_PASSWORD on the server.');
    }
    if (!safeEqual(email, expectedEmail) || !safeEqual(passcode, expectedPassword)) {
      throw new ApiError(401, 'Those credentials were not recognised. Please try again.');
    }

    const store = await cookies();
    store.set(SESSION_COOKIE, createSessionToken(), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 8 * 60 * 60,
    });
    return json({ ok: true });
  } catch (cause) { return apiFailure(cause); }
}
