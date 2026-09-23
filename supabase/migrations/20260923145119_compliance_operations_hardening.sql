create table private.anonymous_form_rate_limits (
  form_key text not null,
  fingerprint text not null,
  window_started_at timestamptz not null,
  attempts integer not null default 1 check (attempts > 0),
  primary key (form_key, fingerprint, window_started_at)
);

comment on table private.anonymous_form_rate_limits is
  'Short-lived abuse counters keyed by a server-side HMAC. Raw network addresses are never stored.';

revoke all on table private.anonymous_form_rate_limits from public, anon, authenticated;

create or replace function public.consume_anonymous_form_rate_limit(
  requested_form_key text,
  request_fingerprint text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_attempts integer;
  current_window timestamptz := date_trunc('hour', now());
  allowed_attempts integer;
begin
  allowed_attempts := case requested_form_key
    when 'data_rights' then 3
    when 'legal_notice' then 5
    else null
  end;

  if allowed_attempts is null
    or request_fingerprint !~ '^[a-f0-9]{64}$'
  then
    return false;
  end if;

  insert into private.anonymous_form_rate_limits (
    form_key,
    fingerprint,
    window_started_at,
    attempts
  )
  values (requested_form_key, request_fingerprint, current_window, 1)
  on conflict (form_key, fingerprint, window_started_at)
  do update set attempts = private.anonymous_form_rate_limits.attempts + 1
  returning attempts into current_attempts;

  return current_attempts <= allowed_attempts;
end;
$$;

revoke all on function public.consume_anonymous_form_rate_limit(text, text) from public;
grant execute on function public.consume_anonymous_form_rate_limit(text, text) to anon, authenticated;

alter table public.legal_notices
  add column legal_hold boolean not null default false;

create or replace function private.record_data_rights_request_received()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.data_rights_request_events (
    request_id,
    actor_id,
    event_type,
    from_status,
    to_status,
    note
  )
  values (
    new.id,
    null,
    'received',
    null,
    new.status,
    'Request received through the public intake form.'
  );

  return new;
end;
$$;

create trigger data_rights_requests_record_received
after insert on public.data_rights_requests
for each row execute function private.record_data_rights_request_received();

revoke all on function private.record_data_rights_request_received() from public;

create or replace function private.record_data_rights_request_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  recorded_event_type text;
begin
  recorded_event_type := case
    when new.status in ('fulfilled', 'partially_fulfilled', 'refused', 'withdrawn')
      and new.status is distinct from old.status
      then 'decision'
    when old.identity_verified_at is null and new.identity_verified_at is not null
      then 'identity_check'
    else 'status_change'
  end;

  insert into public.data_rights_request_events (
    request_id,
    actor_id,
    event_type,
    from_status,
    to_status,
    note
  )
  values (
    new.id,
    (select auth.uid()),
    recorded_event_type,
    old.status,
    new.status,
    new.response_summary
  );

  return new;
end;
$$;

create trigger data_rights_requests_record_update
after update on public.data_rights_requests
for each row execute function private.record_data_rights_request_update();

revoke all on function private.record_data_rights_request_update() from public;

create table private.retention_runs (
  id bigint generated always as identity primary key,
  started_at timestamptz not null,
  completed_at timestamptz not null default now(),
  deleted_counts jsonb not null
);

comment on table private.retention_runs is
  'Audit evidence for scheduled deletion. Counts are retained without copying deleted personal data.';

revoke all on table private.retention_runs from public, anon, authenticated;

create or replace function private.enforce_retention(run_at timestamptz default now())
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  deleted_counts jsonb := '{}'::jsonb;
  deleted_rows integer;
  run_started_at timestamptz := clock_timestamp();
begin
  delete from private.anonymous_form_rate_limits
  where window_started_at < run_at - interval '2 hours';
  get diagnostics deleted_rows = row_count;
  deleted_counts := deleted_counts || jsonb_build_object('rate_limit_windows', deleted_rows);

  delete from public.team_join_requests
  where status = 'closed'
    and updated_at < run_at - interval '6 months';
  get diagnostics deleted_rows = row_count;
  deleted_counts := deleted_counts || jsonb_build_object('closed_team_requests', deleted_rows);

  delete from public.spaces_claims
  where status in ('rejected', 'withdrawn')
    and coalesce(reviewed_at, updated_at) < run_at - interval '12 months';
  get diagnostics deleted_rows = row_count;
  deleted_counts := deleted_counts || jsonb_build_object('closed_space_claims', deleted_rows);

  delete from public.initiatives_claims
  where status in ('rejected', 'withdrawn')
    and coalesce(reviewed_at, updated_at) < run_at - interval '12 months';
  get diagnostics deleted_rows = row_count;
  deleted_counts := deleted_counts || jsonb_build_object('closed_initiative_claims', deleted_rows);

  delete from public.data_rights_requests
  where legal_hold is false
    and decided_at is not null
    and decided_at < run_at - interval '3 years';
  get diagnostics deleted_rows = row_count;
  deleted_counts := deleted_counts || jsonb_build_object('data_rights_cases', deleted_rows);

  delete from public.legal_notices
  where legal_hold is false
    and decided_at is not null
    and decided_at < run_at - interval '3 years';
  get diagnostics deleted_rows = row_count;
  deleted_counts := deleted_counts || jsonb_build_object('legal_notices', deleted_rows);

  insert into private.retention_runs (started_at, deleted_counts)
  values (run_started_at, deleted_counts);

  return deleted_counts;
end;
$$;

revoke all on function private.enforce_retention(timestamptz) from public, anon, authenticated;

create extension if not exists pg_cron with schema pg_catalog;

grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;

select cron.schedule(
  'kintrae-retention-daily',
  '17 3 * * *',
  'select private.enforce_retention();'
);
