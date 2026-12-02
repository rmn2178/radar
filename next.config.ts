import type { NextConfig } from 'next';
const storage = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseHostname = storage ? new URL(storage).hostname : null;
const config: NextConfig = {
  // ── Image optimization ──
  images: {
    remotePatterns: supabaseHostname ? [
      { protocol: 'https', hostname: supabaseHostname, pathname: '/storage/v1/object/public/**' },
    ] : [],
    dangerouslyAllowSVG: true,
    dangerouslyAllowLocalIP: true,
    // Aggressive caching for images
    minimumCacheTTL: 60 * 60 * 24 * 365, // 1 year
    // Optimize image formats and sizes
    formats: ['image/avif', 'image/webp'],
  },
  // ── Server-side caching ──
  onDemandEntries: {
    maxInactiveAge: 60 * 60 * 1000, // 1 hour (increased for better reuse)
    pagesBufferLength: 10, // Keep more pages hot
  },
  // ── Production optimizations ──
  compress: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  // Turbopack for Next.js 16 (tree-shaking handled automatically)
  turbopack: {},
  // ── Security & Performance headers ──
  async headers() {
    return [{
      source: '/(.*)',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        { key: 'Content-Security-Policy', value: "object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'" },
        // Cache static content aggressively
        { key: 'Cache-Control', value: 'public, max-age=31536000, immutable', source: '/static/**' },
        // ISR pages: cache for 1 hour, revalidate in background
        { key: 'Cache-Control', value: 's-maxage=3600, stale-while-revalidate=86400', source: '/!(api|admin)/**' },
      ]
    }];
  },
};
export default config;
