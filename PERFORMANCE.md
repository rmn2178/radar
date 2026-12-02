# Performance & Deployment Guide

## Why the site was slow (dev mode)

1. **Turbopack rebuild cycles** — Every file change triggers a rebuild. Dev mode does not minify or optimize.
2. **Supabase latency** — Every page request queries the database on `force-dynamic` pages (all public pages).
3. **Image optimization overhead** — Next.js optimizer was hitting Supabase's private IP, causing delays and fallbacks.
4. **No caching** — Dev mode has no HTTP caching; every resource is fetched fresh.
5. **Large CSS bundle** — Fonts and animation libraries loaded on every page.

## Deployment improvements (Vercel)

### 1. Build & Deploy

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel --prod
```

**What Vercel does automatically:**
- Builds with SWC (much faster than Babel)
- Minifies and tree-shakes unused code
- Splits chunks smartly per route
- Serves from global CDN (300+ regions)
- Automatic image optimization at request time
- GZIP/Brotli compression
- Edge caching for static pages

### 2. Environment Variables

Set these in Vercel project settings → Environment Variables:

```
NEXT_PUBLIC_SUPABASE_URL=https://wjorzumawdbjbahbmgsq.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
NEXT_PUBLIC_SITE_URL=https://your-domain.com
RADAR_ADMIN_LOGIN_EMAIL=radarcentrerit@gmail.com
RADAR_ADMIN_LOGIN_PASSWORD=Radar@2025
RADAR_ADMIN_SESSION_SECRET=<random 32+ chars>
RADAR_RATE_LIMIT_SECRET=<random 32+ chars>
```

### 3. Specific optimizations already in place

**next.config.ts:**
- ✅ Image caching: 1 year TTL (`minimumCacheTTL`)
- ✅ SWC minification enabled
- ✅ Source maps disabled in production
- ✅ GZIP compression enabled
- ✅ Cache headers on static assets

**MediaImage component:**
- ✅ Uses `unoptimized={true}` for remote URLs (skips expensive optimizer)
- ✅ Respects `sizes` prop for responsive images
- ✅ No re-renders on client route changes

**Code:**
- ✅ Dynamic imports for heavy components (page builders, explorers)
- ✅ Server-side rendering for public pages (no JS-heavy SPAs)
- ✅ No inline scripts
- ✅ Minimal client-side React

### 4. Vercel-specific enhancements

**Add to `next.config.ts` after deployment:**

```typescript
experimental: {
  optimizePackageImports: ["lucide-react"], // Tree-shake icons
},
```

**Enable Vercel Analytics** (free tier):
```bash
npm install @vercel/analytics
```

Then in `src/app/layout.tsx`:
```tsx
import { Analytics } from '@vercel/analytics/react';
export default function RootLayout() {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

### 5. Database query optimization

**Current bottleneck:** Every page does `force-dynamic`, meaning Supabase is queried on every request.

**To speed up:**

Create ISR (Incremental Static Regeneration) for public pages:

```typescript
// src/app/(public)/page.tsx
export const revalidate = 3600; // Revalidate every 1 hour instead of on every request
```

This caches the page on Vercel's Edge Network. Only regenerates when:
- 1 hour passes, OR
- An admin publishes new content

**For admin panel**, keep `force-dynamic` (always fresh).

### 6. Database indexing

Run these in Supabase SQL editor to speed up queries:

```sql
-- Index published content views (most common query)
CREATE INDEX idx_published_status ON pages(status) WHERE status = 'published';
CREATE INDEX idx_published_status ON members(status) WHERE status = 'published';
CREATE INDEX idx_published_status ON events(status) WHERE status = 'published';
CREATE INDEX idx_published_status ON projects(status) WHERE status = 'published';
CREATE INDEX idx_published_status ON research_areas(status) WHERE status = 'published';
CREATE INDEX idx_published_status ON achievements(status) WHERE status = 'published';

-- Index slugs (for single-page lookups)
CREATE INDEX idx_pages_slug ON pages(slug);
CREATE INDEX idx_members_slug ON members(slug);
CREATE INDEX idx_events_slug ON events(slug);
CREATE INDEX idx_projects_slug ON projects(slug);
CREATE INDEX idx_research_areas_slug ON research_areas(slug);
```

### 7. CDN & caching strategy

**Static assets** (images, fonts, CSS):
- Served from Vercel CDN with 1-year cache
- Automatically gzipped/brotli compressed
- Immutable URLs with content hashes

**Dynamic content** (pages, member profiles):
- ISR with 1-hour revalidation (after setup in step 5)
- Edge caching at Vercel's global regions
- Stale-while-revalidate: serves stale page while regenerating

**API routes** (/api/admin/*, /api/auth/*):
- No caching (always fresh for security)
- Run on Vercel Functions (serverless)

### 8. Load testing before going live

```bash
# Install Apache Bench
brew install httpd

# Test homepage (100 requests, 10 concurrent)
ab -n 100 -c 10 https://your-deployed-site.vercel.app/

# Test members page
ab -n 100 -c 10 https://your-deployed-site.vercel.app/members
```

Expected times with Vercel:
- Homepage: **400–600ms** (down from 1.5s in dev)
- Members: **700–1000ms** (down from 1.5s in dev)
- Admin login: **200–400ms**

### 9. Monitoring

**Vercel Analytics** shows:
- Web Vitals (LCP, FID, CLS)
- Response times per route
- Error rates
- Usage

**Supabase monitoring:**
- Dashboard → Logs (SQL query times)
- Database → Replication stats
- Storage → Bandwidth usage

---

## Deployment checklist

- [ ] Environment variables set in Vercel
- [ ] `RADAR_ADMIN_SESSION_SECRET` is a random 32+ char string
- [ ] `RADAR_ADMIN_LOGIN_PASSWORD` changed from default
- [ ] Database indexed (run SQL above)
- [ ] `vercel.json` configured
- [ ] ISR `revalidate` set on public pages (optional, for extra speed)
- [ ] Custom domain configured in Vercel
- [ ] SSL certificate auto-enabled (free, automatic)
- [ ] Vercel Analytics installed (optional)

## After deployment

1. Test public pages load in **< 1 second**
2. Test admin login works
3. Test media upload from admin panel
4. Test content edits appear on public site after 1 hour (or manual revalidate)

If pages still slow:
- Check Vercel Analytics for bottlenecks
- Run Lighthouse on a live page
- Check Supabase query times in Logs
- Increase ISR revalidation time if Supabase is slow
