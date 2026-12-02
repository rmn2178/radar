import { cookies } from 'next/headers';
import { apiFailure, json } from '@/lib/http';
import { SESSION_COOKIE } from '@/lib/auth/require-admin';

export async function POST() {
  try {
    const store = await cookies();
    store.delete(SESSION_COOKIE);
    return json({ ok: true });
  } catch (cause) { return apiFailure(cause); }
}
