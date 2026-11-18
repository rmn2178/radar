import { clearAdminSession } from '@/lib/auth/session';
import { apiFailure, json } from '@/lib/http';

export async function POST() {
  try {
    await clearAdminSession();
    return json({ ok: true });
  } catch (cause) {
    return apiFailure(cause);
  }
}
