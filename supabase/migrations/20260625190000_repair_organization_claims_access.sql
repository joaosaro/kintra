-- Repair production environments where the ownership claim schema exists but
-- grants or policies do not allow claim submission/review consistently.

grant usage on type public.organization_claim_status to authenticated;

alter table public.organization_claims enable row level security;

revoke all on table public.organization_claims from anon, authenticated;
grant select, insert on table public.organization_claims to authenticated;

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

create unique index if not exists organization_claims_one_open_claim_per_user_idx
on public.organization_claims (organization_id, claimant_user_id)
where status in ('pending', 'needs_information');

create index if not exists organization_claims_status_created_at_idx
on public.organization_claims (status, created_at);
