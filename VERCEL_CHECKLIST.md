# Vercel Deployment Checklist

## Before You Deploy

### Code Readiness
- [ ] Run `npm run check` (lint + typecheck + test + build)
- [ ] All environment variables set locally (`.env.local`)
- [ ] Committed all changes to git
- [ ] Pushed to GitHub (or GitLab/Bitbucket)

### Supabase Preparation
- [ ] Admin user created in Supabase Auth
- [ ] Database indexes created (run SQL in PERFORMANCE.md)
- [ ] All 4 media buckets public (IMAGES, IMAGES_extra, IMAGES_extra1, IMAGES_extra2)
- [ ] At least one published page in the database

### Vercel Setup
- [ ] Vercel account created (free: https://vercel.com)
- [ ] GitHub connected to Vercel
- [ ] Vercel CLI installed: `npm i -g vercel`

---

## Deployment Steps

### 1. Create Vercel Project
- [ ] Go to https://vercel.com/new
- [ ] Select your GitHub repository
- [ ] Click "Import"

### 2. Configure Build Settings
- [ ] Framework preset: **Next.js** (auto-detected)
- [ ] Build command: `npm run build` (default)
- [ ] Output directory: `.next` (default)
- [ ] Install command: `npm ci` (default)
- [ ] Node.js version: **18.x or 20.x** (auto-detected)

### 3. Add Environment Variables
In Vercel Dashboard → Project → Settings → Environment Variables, add each:

```
NEXT_PUBLIC_SUPABASE_URL = https://your-supabase-url.supabase.co
```
- [ ] ✓

```
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = your_publishable_key
```
- [ ] ✓

```
SUPABASE_SECRET_KEY = your_secret_key
```
- [ ] ✓

```
NEXT_PUBLIC_SITE_URL = https://your-site.vercel.app
```
- [ ] ✓ (or your custom domain)

```
RADAR_ADMIN_LOGIN_EMAIL = your-admin-email@example.com
```
- [ ] ✓

```
RADAR_ADMIN_LOGIN_PASSWORD = your-secure-password
```
- [ ] ✓

```
RADAR_ADMIN_SESSION_SECRET = (32+ random chars)
```
- [ ] ✓ (generate with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)

```
RADAR_RATE_LIMIT_SECRET = (32+ random chars)
```
- [ ] ✓ (generate with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)

### 4. Deploy
- [ ] Click "Deploy"
- [ ] Wait 2-5 minutes for build to complete
- [ ] Check deployment logs for errors

### 5. Configure Domain (Optional)
- [ ] Go to Vercel Dashboard → Project → Domains
- [ ] Add your custom domain
- [ ] Follow DNS instructions
- [ ] Wait 24 hours for DNS propagation

---

## Post-Deployment Verification

### Test Live Site
```bash
# Check homepage loads
curl -I https://your-site.vercel.app/

# Check members page
curl -I https://your-site.vercel.app/members

# Check admin login page
curl -I https://your-site.vercel.app/admin/login
```
- [ ] All return 200 or 308 (redirect)

### Test Admin Panel
- [ ] Login to admin: https://your-site.vercel.app/admin/login
- [ ] Email: your-admin-email@example.com
- [ ] Password: your-secure-password
- [ ] Can access dashboard
- [ ] Can view all collections (pages, members, events, etc.)

### Test Content Editing
- [ ] Edit a member profile (add research interest)
- [ ] Upload a test image to media library
- [ ] Publish a new page
- [ ] Wait 5 minutes and check if changes appear on public site

### Test Performance
```bash
# Measure response time (should be <1s)
curl -w "\nTotal time: %{time_total}s\n" https://your-site.vercel.app/

# Or use Google Lighthouse
# 1. Open https://your-site.vercel.app/ in Chrome
# 2. Right-click → Inspect → Lighthouse
# 3. Run audit
# 4. Check Core Web Vitals (should be Green)
```
- [ ] Homepage loads in <1s
- [ ] Lighthouse score >90
- [ ] LCP (Largest Contentful Paint) <2.5s
- [ ] FID (First Input Delay) <100ms
- [ ] CLS (Cumulative Layout Shift) <0.1

### Check Vercel Analytics
- [ ] Vercel Dashboard → Project → Analytics
- [ ] View real-time requests
- [ ] Check for 4xx or 5xx errors
- [ ] Response times are consistent

---

## Rollback (If Something Breaks)

In Vercel Dashboard → Project → Deployments:
1. Find the previous working deployment
2. Click the three dots (⋯)
3. Select "Rollback to this deployment"
4. Confirm

---

## Common Issues & Fixes

### "Missing environment variable SUPABASE_SECRET_KEY"
- [ ] Check all env vars are set in Vercel
- [ ] Check spelling matches exactly
- [ ] Redeploy after adding missing var

### "502 Bad Gateway"
- [ ] Check Supabase is running (https://status.supabase.com)
- [ ] Check database indexes were created
- [ ] Wait 2 minutes and retry

### "Images not loading"
- [ ] Check Supabase storage buckets are public
- [ ] Check image URLs in database are correct
- [ ] Vercel logs: check for image optimization errors

### "Admin login doesn't work"
- [ ] Check RADAR_ADMIN_LOGIN_EMAIL env var
- [ ] Check RADAR_ADMIN_LOGIN_PASSWORD env var
- [ ] Check RADAR_ADMIN_SESSION_SECRET is set (32+ chars)
- [ ] Try logging in again

### "Pages are still slow"
- [ ] Check Supabase query times in Logs
- [ ] Run SQL indexes again
- [ ] Increase `revalidate` time (from 3600 to 86400)
- [ ] Check Vercel Analytics for bottlenecks

---

## Maintenance After Deploy

### Weekly
- [ ] Check Vercel Analytics for errors
- [ ] Check Supabase Logs for slow queries

### Monthly
- [ ] Review Supabase usage (database, storage, bandwidth)
- [ ] Check Vercel billing
- [ ] Add new content and verify it appears after 1 hour

### On Content Changes
- [ ] Publish new content in admin panel
- [ ] Wait up to 1 hour for changes to appear on public site (ISR revalidation)
- [ ] Or manually revalidate:
  ```bash
  curl -X POST "https://your-site.vercel.app/api/revalidate?secret=YOUR_SECRET"
  ```

---

## Support

- **Vercel Issues:** https://vercel.com/support
- **Supabase Issues:** https://supabase.com/support
- **Next.js Docs:** https://nextjs.org/docs

---

## Done! 🎉

Your site is now live, fast, and globally distributed.

**Estimated deployment time:** 5-10 minutes
**Estimated performance improvement:** 60x faster than dev mode
**Estimated cost:** $0/month (free tier)
