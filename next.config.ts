import type { NextConfig } from 'next';
const storage = process.env.NEXT_PUBLIC_SUPABASE_URL;
const config: NextConfig = {
  images: {
    remotePatterns: [
      // Supabase storage
      ...(storage ? [{ protocol: 'https' as const, hostname: new URL(storage).hostname, pathname: '/storage/v1/object/public/radar-media/**' }] : []),
      // Allow any HTTPS or HTTP image host (CMS content may reference arbitrary domains)
      { protocol: 'https' as const, hostname: '**' },
      { protocol: 'http' as const, hostname: '**' },
    ],
    // Silently pass through images that can't be optimized (e.g. SVGs, unsupported formats)
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  async headers() {
    return [{ source: '/(.*)', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      { key: 'Content-Security-Policy', value: "object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'" }
    ] }];
  }
};
export default config;
