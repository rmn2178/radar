-- Retain administrative audit logs for 7 days only.

create index if not exists idx_admin_activity_logs_created_at
  on public.admin_activity_logs (created_at);

create or replace function public.prune_old_admin_activity_logs()
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  deleted_count integer;
begin
  delete from public.admin_activity_logs
  where created_at < now() - interval '7 days';
  get diagnostics deleted_count = row_count;
  return deleted_count;
end;
$$;

revoke all on function public.prune_old_admin_activity_logs() from public, anon, authenticated;

-- Schedule daily cleanup at 03:00 UTC when pg_cron is available.
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule('prune-admin-activity-logs')
    where exists (
      select 1 from cron.job where jobname = 'prune-admin-activity-logs'
    );
    perform cron.schedule(
      'prune-admin-activity-logs',
      '0 3 * * *',
      'select public.prune_old_admin_activity_logs();'
    );
  end if;
end;
$$;
