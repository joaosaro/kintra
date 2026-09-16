create type public.data_rights_request_type as enum (
  'access', 'rectification', 'erasure', 'restriction', 'objection', 'portability'
);

create type public.data_rights_request_status as enum (
  'received', 'identity_pending', 'verified', 'in_progress', 'fulfilled',
  'partially_fulfilled', 'refused', 'withdrawn'
);

create table public.data_rights_requests (
  id uuid primary key default gen_random_uuid(),
  request_type public.data_rights_request_type not null,
  status public.data_rights_request_status not null default 'received',
  requester_name text,
  requester_email text not null check (length(requester_email) between 3 and 320),
  requester_user_id uuid references auth.users(id) on delete set null default auth.uid(),
  description text not null check (length(description) between 10 and 8000),
  due_at timestamptz not null default (now() + interval '1 month'),
  identity_method text,
  identity_verified_at timestamptz,
  owner_id uuid references auth.users(id) on delete set null,
  decision_reason text,
  response_summary text,
  decided_at timestamptz,
  legal_hold boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index data_rights_requests_status_due_idx
  on public.data_rights_requests (status, due_at);

alter table public.data_rights_requests enable row level security;
revoke all on table public.data_rights_requests from anon, authenticated;
grant insert on table public.data_rights_requests to anon, authenticated;
grant select on table public.data_rights_requests to authenticated;
grant update on table public.data_rights_requests to authenticated;

create policy "data_rights_requests_insert_public"
on public.data_rights_requests for insert to anon, authenticated
with check (
  status = 'received'
  and owner_id is null
  and decided_at is null
  and (requester_user_id is null or requester_user_id = (select auth.uid()))
);

create policy "data_rights_requests_select_requester_or_curator"
on public.data_rights_requests for select to authenticated
using (
  requester_user_id = (select auth.uid())
  or private.has_role('curator'::public.app_role)
);

create policy "data_rights_requests_update_curator"
on public.data_rights_requests for update to authenticated
using (private.has_role('curator'::public.app_role))
with check (private.has_role('curator'::public.app_role));

create table public.data_rights_request_events (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.data_rights_requests(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  event_type text not null check (event_type in ('received', 'identity_check', 'status_change', 'decision')),
  from_status public.data_rights_request_status,
  to_status public.data_rights_request_status,
  note text,
  created_at timestamptz not null default now()
);

create index data_rights_request_events_request_idx
  on public.data_rights_request_events (request_id, created_at);

alter table public.data_rights_request_events enable row level security;
revoke all on table public.data_rights_request_events from anon, authenticated;
grant select, insert on table public.data_rights_request_events to authenticated;

create policy "data_rights_request_events_select_curator"
on public.data_rights_request_events for select to authenticated
using (private.has_role('curator'::public.app_role));

create policy "data_rights_request_events_insert_curator"
on public.data_rights_request_events for insert to authenticated
using (private.has_role('curator'::public.app_role))
with check (private.has_role('curator'::public.app_role) and actor_id = (select auth.uid()));

comment on table public.data_rights_requests is
  'GDPR data-rights cases with proportional identity checks, one-month tracking, decisions, and legal holds.';
comment on table public.data_rights_request_events is
  'Append-only curator audit trail for data-rights case handling.';
