-- Repair production environments where ownership migrations were recorded
-- without the claim schema, grants, or policies reaching the database.

do $$
begin
  if not exists (
    select 1
    from pg_type
    join pg_namespace on pg_namespace.oid = pg_type.typnamespace
    where pg_namespace.nspname = 'public'
      and pg_type.typname = 'organization_claim_status'
  ) then
    create type public.organization_claim_status as enum (
      'pending',
      'needs_information',
      'approved',
      'rejected',
      'withdrawn'
    );
  end if;
end $$;

alter table public.organizations
  add column if not exists owner_user_id uuid references auth.users (id) on delete set null,
  add column if not exists ownership_updated_at timestamptz;

create index if not exists organizations_owner_user_id_idx
on public.organizations (owner_user_id)
where owner_user_id is not null;

create table if not exists public.organization_claims (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  claimant_user_id uuid not null references auth.users (id) on delete cascade,
  status public.organization_claim_status not null default 'pending',
  relationship text not null,
  role_title text,
  organization_email text not null,
  verification_note text not null,
  review_note text,
  reviewed_by_user_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  reviewed_at timestamptz
);

alter table public.organization_claims
  add column if not exists organization_id uuid references public.organizations (id) on delete cascade,
  add column if not exists claimant_user_id uuid references auth.users (id) on delete cascade,
  add column if not exists status public.organization_claim_status not null default 'pending',
  add column if not exists relationship text not null default '',
  add column if not exists role_title text,
  add column if not exists organization_email text not null default '',
  add column if not exists verification_note text not null default '',
  add column if not exists review_note text,
  add column if not exists reviewed_by_user_id uuid references auth.users (id) on delete set null,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now(),
  add column if not exists reviewed_at timestamptz;

create table if not exists public.organization_ownership_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  event_type text not null check (
    event_type in (
      'claim_submitted',
      'claim_approved',
      'claim_rejected',
      'claim_withdrawn',
      'ownership_assigned',
      'ownership_relinquished',
      'ownership_revoked'
    )
  ),
  actor_user_id uuid references auth.users (id) on delete set null,
  subject_user_id uuid references auth.users (id) on delete set null,
  reason text,
  created_at timestamptz not null default now()
);

alter table public.organization_ownership_events
  add column if not exists organization_id uuid references public.organizations (id) on delete cascade,
  add column if not exists event_type text,
  add column if not exists actor_user_id uuid references auth.users (id) on delete set null,
  add column if not exists subject_user_id uuid references auth.users (id) on delete set null,
  add column if not exists reason text,
  add column if not exists created_at timestamptz not null default now();

create unique index if not exists organization_claims_one_open_claim_per_user_idx
on public.organization_claims (organization_id, claimant_user_id)
where status in ('pending', 'needs_information');

create index if not exists organization_claims_status_created_at_idx
on public.organization_claims (status, created_at);

create index if not exists organization_ownership_events_org_created_at_idx
on public.organization_ownership_events (organization_id, created_at desc);

drop trigger if exists organization_claims_set_updated_at on public.organization_claims;

create trigger organization_claims_set_updated_at
before update on public.organization_claims
for each row execute function private.set_updated_at();

alter table public.organization_claims enable row level security;
alter table public.organization_ownership_events enable row level security;

revoke all on table public.organization_claims from anon, authenticated;
grant select, insert on table public.organization_claims to authenticated;

revoke all on table public.organization_ownership_events from anon, authenticated;
grant select on table public.organization_ownership_events to authenticated;

grant usage on type public.organization_claim_status to authenticated;
grant select (owner_user_id, ownership_updated_at)
on table public.organizations to anon, authenticated;

drop policy if exists "organization_claims_select_own_or_curator" on public.organization_claims;
drop policy if exists "organization_claims_select_own_or_privileged" on public.organization_claims;

create policy "organization_claims_select_own_or_privileged"
on public.organization_claims
for select
to authenticated
using (
  claimant_user_id = (select auth.uid())
  or (select private.has_role('curator'::public.app_role))
  or (select private.has_role('admin'::public.app_role))
);

drop policy if exists "organization_claims_insert_own" on public.organization_claims;

create policy "organization_claims_insert_own"
on public.organization_claims
for insert
to authenticated
with check (
  claimant_user_id = (select auth.uid())
  and status = 'pending'
  and exists (
    select 1
    from public.organizations
    where organizations.id = organization_claims.organization_id
      and organizations.status = 'approved'
      and organizations.owner_user_id is null
  )
);

drop policy if exists "ownership_events_select_curator" on public.organization_ownership_events;
drop policy if exists "ownership_events_select_privileged" on public.organization_ownership_events;

create policy "ownership_events_select_privileged"
on public.organization_ownership_events
for select
to authenticated
using (
  (select private.has_role('curator'::public.app_role))
  or (select private.has_role('admin'::public.app_role))
);

create or replace function public.review_organization_claim(
  claim_id uuid,
  decision text,
  reviewer_note text default null
)
returns public.organization_claims
language plpgsql
security definer
set search_path = ''
as $$
declare
  claim public.organization_claims;
begin
  if not (
    (select private.has_role('curator'::public.app_role))
    or (select private.has_role('admin'::public.app_role))
  ) then
    raise exception 'Insufficient permissions';
  end if;

  if decision not in ('approved', 'rejected', 'needs_information') then
    raise exception 'Invalid claim decision';
  end if;

  select *
  into claim
  from public.organization_claims
  where id = claim_id
    and status in ('pending', 'needs_information')
  for update;

  if claim.id is null then
    raise exception 'Claim not found or already resolved';
  end if;

  if decision = 'approved' then
    update public.organizations
    set
      owner_user_id = claim.claimant_user_id,
      ownership_updated_at = now()
    where id = claim.organization_id
      and owner_user_id is null;

    if not found then
      raise exception 'Organization already has an owner';
    end if;
  end if;

  update public.organization_claims
  set
    status = decision::public.organization_claim_status,
    review_note = nullif(btrim(reviewer_note), ''),
    reviewed_by_user_id = (select auth.uid()),
    reviewed_at = case when decision = 'needs_information' then null else now() end
  where id = claim_id
  returning * into claim;

  insert into public.organization_ownership_events (
    organization_id,
    event_type,
    actor_user_id,
    subject_user_id,
    reason
  )
  values (
    claim.organization_id,
    case decision
      when 'approved' then 'claim_approved'
      when 'rejected' then 'claim_rejected'
      else 'claim_submitted'
    end,
    (select auth.uid()),
    claim.claimant_user_id,
    nullif(btrim(reviewer_note), '')
  );

  return claim;
end;
$$;

create or replace function public.relinquish_organization_ownership(org_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform set_config('kintrae.ownership_operation', 'true', true);

  update public.organizations
  set owner_user_id = null, ownership_updated_at = now()
  where id = org_id
    and owner_user_id = (select auth.uid());

  if not found then
    raise exception 'Organization is not owned by this account';
  end if;

  insert into public.organization_ownership_events (
    organization_id, event_type, actor_user_id, subject_user_id
  )
  values (org_id, 'ownership_relinquished', (select auth.uid()), (select auth.uid()));
end;
$$;

revoke all on function public.review_organization_claim(uuid, text, text) from public;
grant execute on function public.review_organization_claim(uuid, text, text) to authenticated;

revoke all on function public.relinquish_organization_ownership(uuid) from public;
grant execute on function public.relinquish_organization_ownership(uuid) to authenticated;
