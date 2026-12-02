import { NextResponse, type NextRequest } from 'next/server';

// Admin authorization is an HMAC-signed application cookie verified in
// requireAdmin/requireAdminApi; no Supabase session refresh is needed here.
export function proxy(request: NextRequest) {
  const response = NextResponse.next({ request });
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

export const config = { matcher: ['/admin/:path*', '/api/admin/:path*', '/api/auth/:path*'] };
