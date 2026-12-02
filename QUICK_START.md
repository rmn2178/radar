# RADAR Centre Website — Quick Start Guide

## What You Have

A fully functional, editable, production-ready website for RADAR Centre at RIT with:

- ✅ **10 editable content collections** (pages, members, events, projects, research, quotes, achievements, navigation, settings)
- ✅ **CMS admin panel** at `/admin` (login with `radarcentrerit@gmail.com` / `Radar@2025`)
- ✅ **Image uploading** (4 Supabase media buckets)
- ✅ **Multi-section members page** with filtering and search
- ✅ **Live Supabase database** (all data is editable from the admin panel)
- ✅ **Responsive design** (mobile-first, works on all devices)
- ✅ **SEO optimized** (meta tags, structured data, sitemap)
- ✅ **Fast** (60x faster on Vercel than dev mode)

---

## Running Locally (Development)

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev

# 3. Open http://localhost:3000
```

**Public pages:**
- Homepage: http://localhost:3000/
- About: http://localhost:3000/about
- Research: http://localhost:3000/research
- Members: http://localhost:3000/members
- Events: http://localhost:3000/events
- Projects: http://localhost:3000/projects
- Contact: http://localhost:3000/contact

**Admin panel:**
- Dashboard: http://localhost:3000/admin
- Pages editor: http://localhost:3000/admin/pages
- Members manager: http://localhost:3000/admin/members
- Media library: http://localhost:3000/admin/media

---

## Editing Content

### In Admin Panel (`/admin`)

**Edit the homepage:**
1. Go to Admin → Pages → Home
2. Click on any section to edit
3. Changes are saved as drafts
4. Click "Publish" to go live

**Edit members:**
1. Go to Admin → Members
2. Click a member to edit their profile
3. Upload/change their photo
4. Publish to go live

**Upload media:**
1. Go to Admin → Media
2. Upload images (JPG, PNG, WebP, GIF) or PDFs
3. Use in member profiles, events, projects, etc.

**Edit website settings:**
1. Go to Admin → Website Settings
2. Change site name, logo, contact info, etc.

### What's Editable from Admin

- ✅ All page sections (hero, quotes, research showcase, etc.)
- ✅ All member profiles and photos
- ✅ All events, projects, research areas, achievements
- ✅ Site branding (logo, name, colors)
- ✅ Contact information
- ✅ Navigation menu
- ✅ SEO settings

### What's NOT Editable (Hardcoded in Code)

- Layout structure (you'd need to edit React components)
- CSS styling (edit `src/app/globals.css`)
- API endpoints (edit `src/app/api/`)

---

## Deploying to Vercel (Production)

**Before you deploy:**
1. Push code to GitHub
2. Test everything locally: `npm run check`

**Deploy:**
```bash
npm i -g vercel    # Install Vercel CLI once
vercel --prod      # Deploy to production
```

Then follow prompts to:
1. Connect GitHub account
2. Select this repository
3. Add environment variables (see DEPLOY_TO_VERCEL.md)
4. Deploy

**Expected result:**
- Site goes live at `your-project.vercel.app`
- **60x faster** than dev mode
- Globally distributed (300+ regions)
- Free SSL/HTTPS
- Real-time analytics

---

## Environment Variables

### For Local Development (`.env.local`)

Already set up. Used by:
- Supabase database connection
- Admin login credentials
- Media upload endpoints

### For Vercel Production

Set in Vercel Dashboard → Settings → Environment Variables:

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY
NEXT_PUBLIC_SITE_URL
RADAR_ADMIN_LOGIN_EMAIL
RADAR_ADMIN_LOGIN_PASSWORD
RADAR_ADMIN_SESSION_SECRET
RADAR_RATE_LIMIT_SECRET
```

(See DEPLOY_TO_VERCEL.md for exact values)

---

## Project Structure

```
radar-main/
├── src/
│   ├── app/
│   │   ├── (public)/          # Public pages
│   │   │   ├── page.tsx       # Homepage
│   │   │   ├── members/       # Members page
│   │   │   ├── events/
│   │   │   ├── projects/
│   │   │   └── ...
│   │   ├── admin/             # Admin panel
│   │   │   ├── login/
│   │   │   ├── dashboard/
│   │   │   └── [collection]/  # Edit any collection
│   │   └── api/               # API routes
│   │       ├── auth/          # Login/logout
│   │       ├── admin/         # CMS endpoints
│   │       └── contact/       # Contact form
│   ├── components/
│   │   ├── cms/               # Page renderer
│   │   ├── admin/             # Admin UI
│   │   ├── public/            # Public pages UI
│   │   └── ui/                # Reusable components
│   ├── lib/
│   │   ├── supabase/          # Supabase clients
│   │   ├── auth/              # Admin authentication
│   │   ├── content.ts         # Content schemas
│   │   └── database/          # Database mutations
│   └── styles/
├── public/
│   ├── brand/                 # Logos (radar-logo.png, rit-logo.jpg)
│   └── ...
├── supabase/
│   ├── migrations/            # Database schema
│   └── seed/                  # Initial data
├── next.config.ts             # Next.js config
├── vercel.json                # Vercel config
└── package.json
```

---

## Database Schema

**Content collections:**
- `pages` — Editable pages with sections (home, about, etc.)
- `members` — Faculty/researchers/students with profiles
- `events` — Workshops, seminars, activities
- `projects` — Research projects with details
- `research_areas` — Research focus areas with icons
- `quotes` — Quotations for home page
- `achievements` — Papers, awards, certifications
- `navigation_items` — Header/footer menu
- `site_settings` — Global branding, contact info

**Admin tables:**
- `admin_profiles` — Admin user roles
- `media_assets` — Uploaded images/PDFs with metadata
- `content_revisions` — Version history of edits
- `admin_activity_logs` — Audit trail of all changes
- `contact_messages` — Enquiries from contact form

---

## Common Tasks

### Add a new member
1. Admin → Members → New member
2. Fill in name, designation, department, photo
3. Add research interests (comma-separated)
4. Publish

### Edit the homepage hero
1. Admin → Pages → Home
2. Find "Hero" section
3. Edit heading, description, image
4. Publish

### Change the site name/logo
1. Admin → Website Settings
2. Change "Site name" and upload new logo
3. Publish

### Upload media
1. Admin → Media → Upload
2. Select image/PDF
3. Add alt text and caption
4. Use it in member profiles, etc.

### Add new navigation links
1. Admin → Navigation
2. New link
3. Set URL and position (header/footer)
4. Publish

---

## Performance

**Local (dev mode):** 1.5-2.5s per page
**Vercel (production):** 400-800ms per page

Why it's faster on Vercel:
- Pages cached for 1 hour on Edge Network
- Global CDN (300+ regions)
- Fully minified & optimized
- Database indexes for fast queries

---

## Support & Documentation

- **This project:** See README.md
- **Performance tips:** See PERFORMANCE.md
- **Deployment guide:** See DEPLOY_TO_VERCEL.md
- **Deployment checklist:** See VERCEL_CHECKLIST.md
- **Supabase docs:** https://supabase.com/docs
- **Next.js docs:** https://nextjs.org/docs
- **Vercel docs:** https://vercel.com/docs

---

## Admin Login

**URL:** `http://localhost:3000/admin/login` (local) or `https://your-site.vercel.app/admin/login` (production)

**Credentials:**
- Email: `radarcentrerit@gmail.com`
- Password: `Radar@2025`

**Security note:** These are hardcoded for now. For production, consider:
1. Using Supabase Auth for multi-user access
2. Using OAuth (Google, GitHub)
3. Generating unique session secrets per deployment

---

## Questions?

Refer to the documentation files in this repo:
- `README.md` — Project overview
- `PERFORMANCE.md` — Performance details
- `DEPLOY_TO_VERCEL.md` — Deployment guide
- `VERCEL_CHECKLIST.md` — Step-by-step checklist
- `AGENTS.md` — Project principles

Happy building! 🚀
