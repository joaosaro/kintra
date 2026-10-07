create type public.organization_claim_status as enum (
  'pending',
  'needs_information',
  'approved',
  'rejected',
  'withdrawn'
);

alter table public.organizations
  add column owner_user_id uuid references auth.users (id) on delete set null,
  add column ownership_updated_at timestamptz;

create index organizations_owner_user_id_idx
on public.organizations (owner_user_id)
where owner_user_id is not null;

create table public.organization_claims (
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

create unique index organization_claims_one_open_claim_per_user_idx
on public.organization_claims (organization_id, claimant_user_id)
where status in ('pending', 'needs_information');

create index organization_claims_status_created_at_idx
on public.organization_claims (status, created_at);

create table public.organization_ownership_events (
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

create index organization_ownership_events_org_created_at_idx
on public.organization_ownership_events (organization_id, created_at desc);

create trigger organization_claims_set_updated_at
before update on public.organization_claims
for each row execute function private.set_updated_at();

alter table public.organization_claims enable row level security;
alter table public.organization_ownership_events enable row level security;

create policy "organization_claims_select_own_or_curator"
on public.organization_claims
for select
to authenticated
using (
  claimant_user_id = (select auth.uid())
  or (select private.has_role('curator'::public.app_role))
);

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

create policy "ownership_events_select_curator"
on public.organization_ownership_events
for select
to authenticated
using ((select private.has_role('curator'::public.app_role)));

revoke all on table public.organization_claims from anon, authenticated;
grant select, insert on table public.organization_claims to authenticated;

revoke all on table public.organization_ownership_events from anon, authenticated;
grant select on table public.organization_ownership_events to authenticated;

grant select (owner_user_id, ownership_updated_at)
on table public.organizations to anon, authenticated;

create policy "organizations_update_owner"
on public.organizations
for update
to authenticated
using (
  status = 'approved'
  and owner_user_id = (select auth.uid())
)
with check (
  status = 'approved'
  and owner_user_id = (select auth.uid())
);

create or replace function private.protect_owner_managed_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if
    old.owner_user_id = (select auth.uid())
    and not (select private.has_role('curator'::public.app_role))
    and current_setting('kintrae.ownership_operation', true) is distinct from 'true'
    and (
      new.owner_user_id is distinct from old.owner_user_id
      or new.status is distinct from old.status
      or new.slug is distinct from old.slug
      or new.acronym is distinct from old.acronym
      or new.public_position_status is distinct from old.public_position_status
      or new.public_position_text is distinct from old.public_position_text
      or new.submitter_id is distinct from old.submitter_id
    )
  then
    raise exception 'Organization owners cannot update protected fields';
  end if;

  return new;
end;
$$;

create trigger organizations_protect_owner_managed_fields
before update on public.organizations
for each row execute function private.protect_owner_managed_fields();

revoke all on function private.protect_owner_managed_fields() from public;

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
  if not (select private.has_role('curator'::public.app_role)) then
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
declare
  previous_owner uuid;
begin
  perform set_config('kintrae.ownership_operation', 'true', true);

  update public.organizations
  set owner_user_id = null, ownership_updated_at = now()
  where id = org_id
    and owner_user_id = (select auth.uid())
  returning owner_user_id into previous_owner;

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
