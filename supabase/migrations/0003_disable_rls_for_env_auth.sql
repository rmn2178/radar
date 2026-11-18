-- Migration: disable RLS on all admin tables and grant anon full access.
-- Auth is now handled at the application layer via env-based passcode + HMAC cookie.
-- This replaces Supabase Auth as the access gate for the admin CMS.

do $$
declare
  t text;
begin
  foreach t in array array[
    'pages', 'members', 'events', 'projects', 'research_areas',
    'quotes', 'achievements', 'navigation_items', 'site_settings',
    'contact_messages', 'content_revisions', 'admin_activity_logs',
    'media_assets', 'admin_profiles', 'rate_limit_buckets'
  ]
  loop
    execute format('alter table public.%I disable row level security', t);
    execute format('grant all on public.%I to anon, authenticated', t);
  end loop;
end;
$$;
