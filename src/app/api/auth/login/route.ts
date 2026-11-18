import { ApiError, apiFailure, json, readJson } from '@/lib/http';
import { setAdminSession } from '@/lib/auth/session';

export async function POST(request: Request) {
  try {
    const body = await readJson(request) as { email?: unknown; password?: unknown } | null;
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password.trim() : '';

    if (!email) throw new ApiError(400, 'Enter your email address.');
    if (!password) throw new ApiError(400, 'Enter your password.');

    const adminEmail = process.env.RADAR_ADMIN_LOGIN_EMAIL?.trim().toLowerCase() ?? '';
    const adminPassword = process.env.RADAR_ADMIN_PASSCODE?.trim() ?? '';

    if (!adminEmail || !adminPassword)
      throw new ApiError(503, 'Admin credentials are not configured. Set RADAR_ADMIN_LOGIN_EMAIL and RADAR_ADMIN_PASSCODE.');

    if (email !== adminEmail || password !== adminPassword)
      throw new ApiError(401, 'The email or password was not recognised. Please try again.');

    await setAdminSession();
    return json({ ok: true });
  } catch (cause) {
    return apiFailure(cause);
  }
}
