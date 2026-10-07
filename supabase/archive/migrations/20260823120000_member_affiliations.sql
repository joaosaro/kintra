create table if not exists public.spaces_member_affiliations (
  user_id uuid not null references auth.users(id) on delete cascade,
  space_id uuid not null references public.spaces(id) on delete cascade,
  relationship text not null check (
    relationship in ('member', 'supporter', 'interested')
  ),
  visibility text not null default 'organization_page'
    check (visibility in ('private', 'organization_page')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, space_id)
);

create table if not exists public.initiatives_member_affiliations (
  user_id uuid not null references auth.users(id) on delete cascade,
  initiative_id uuid not null references public.initiatives(id) on delete cascade,
  relationship text not null check (
    relationship in ('member', 'supporter', 'interested')
  ),
  visibility text not null default 'organization_page'
    check (visibility in ('private', 'organization_page')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, initiative_id)
);

drop trigger if exists spaces_member_affiliations_set_updated_at
on public.spaces_member_affiliations;
create trigger spaces_member_affiliations_set_updated_at
before update on public.spaces_member_affiliations
for each row execute function private.set_updated_at();

drop trigger if exists initiatives_member_affiliations_set_updated_at
on public.initiatives_member_affiliations;
create trigger initiatives_member_affiliations_set_updated_at
before update on public.initiatives_member_affiliations
for each row execute function private.set_updated_at();

alter table public.spaces_member_affiliations enable row level security;
alter table public.initiatives_member_affiliations enable row level security;

drop policy if exists "spaces_member_affiliations_select_own"
on public.spaces_member_affiliations;
create policy "spaces_member_affiliations_select_own"
on public.spaces_member_affiliations
for select
to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "spaces_member_affiliations_select_public_org_page"
on public.spaces_member_affiliations;
create policy "spaces_member_affiliations_select_public_org_page"
on public.spaces_member_affiliations
for select
to authenticated
using (visibility = 'organization_page');

drop policy if exists "spaces_member_affiliations_select_curator"
on public.spaces_member_affiliations;
create policy "spaces_member_affiliations_select_curator"
on public.spaces_member_affiliations
for select
to authenticated
using (private.has_role('curator'::public.app_role));

drop policy if exists "spaces_member_affiliations_select_owner"
on public.spaces_member_affiliations;
create policy "spaces_member_affiliations_select_owner"
on public.spaces_member_affiliations
for select
to authenticated
using (
  exists (
    select 1
    from public.spaces
    where spaces.id = spaces_member_affiliations.space_id
      and spaces.owner_user_id = (select auth.uid())
  )
);

drop policy if exists "initiatives_member_affiliations_select_own"
on public.initiatives_member_affiliations;
create policy "initiatives_member_affiliations_select_own"
on public.initiatives_member_affiliations
for select
to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "initiatives_member_affiliations_select_public_org_page"
on public.initiatives_member_affiliations;
create policy "initiatives_member_affiliations_select_public_org_page"
on public.initiatives_member_affiliations
for select
to authenticated
using (visibility = 'organization_page');

drop policy if exists "initiatives_member_affiliations_select_curator"
on public.initiatives_member_affiliations;
create policy "initiatives_member_affiliations_select_curator"
on public.initiatives_member_affiliations
for select
to authenticated
using (private.has_role('curator'::public.app_role));

drop policy if exists "initiatives_member_affiliations_select_owner"
on public.initiatives_member_affiliations;
create policy "initiatives_member_affiliations_select_owner"
on public.initiatives_member_affiliations
for select
to authenticated
using (
  exists (
    select 1
    from public.initiatives
    where initiatives.id = initiatives_member_affiliations.initiative_id
      and initiatives.owner_user_id = (select auth.uid())
  )
);

drop policy if exists "profiles_select_visible_member_affiliations"
on public.profiles;
create policy "profiles_select_visible_member_affiliations"
on public.profiles
for select
to authenticated
using (
  exists (
    select 1
    from public.spaces_member_affiliations
    where spaces_member_affiliations.user_id = profiles.id
      and spaces_member_affiliations.visibility = 'organization_page'
  )
  or exists (
    select 1
    from public.initiatives_member_affiliations
    where initiatives_member_affiliations.user_id = profiles.id
      and initiatives_member_affiliations.visibility = 'organization_page'
  )
);

drop policy if exists "profiles_select_privileged_member_affiliations"
on public.profiles;
create policy "profiles_select_privileged_member_affiliations"
on public.profiles
for select
to authenticated
using (
  private.has_role('curator'::public.app_role)
  or exists (
    select 1
    from public.spaces_member_affiliations
    join public.spaces
      on spaces.id = spaces_member_affiliations.space_id
    where spaces_member_affiliations.user_id = profiles.id
      and spaces.owner_user_id = (select auth.uid())
  )
  or exists (
    select 1
    from public.initiatives_member_affiliations
    join public.initiatives
      on initiatives.id = initiatives_member_affiliations.initiative_id
    where initiatives_member_affiliations.user_id = profiles.id
      and initiatives.owner_user_id = (select auth.uid())
  )
);

drop policy if exists "spaces_member_affiliations_insert_own"
on public.spaces_member_affiliations;
create policy "spaces_member_affiliations_insert_own"
on public.spaces_member_affiliations
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.spaces
    where spaces.id = spaces_member_affiliations.space_id
      and spaces.status = 'approved'
  )
);

drop policy if exists "initiatives_member_affiliations_insert_own"
on public.initiatives_member_affiliations;
create policy "initiatives_member_affiliations_insert_own"
on public.initiatives_member_affiliations
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.initiatives
    where initiatives.id = initiatives_member_affiliations.initiative_id
      and initiatives.status = 'approved'
  )
);

drop policy if exists "spaces_member_affiliations_update_own"
on public.spaces_member_affiliations;
create policy "spaces_member_affiliations_update_own"
on public.spaces_member_affiliations
for update
to authenticated
using (user_id = (select auth.uid()))
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.spaces
    where spaces.id = spaces_member_affiliations.space_id
      and spaces.status = 'approved'
  )
);

drop policy if exists "initiatives_member_affiliations_update_own"
on public.initiatives_member_affiliations;
create policy "initiatives_member_affiliations_update_own"
on public.initiatives_member_affiliations
for update
to authenticated
using (user_id = (select auth.uid()))
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.initiatives
    where initiatives.id = initiatives_member_affiliations.initiative_id
      and initiatives.status = 'approved'
  )
);

drop policy if exists "spaces_member_affiliations_delete_own"
on public.spaces_member_affiliations;
create policy "spaces_member_affiliations_delete_own"
on public.spaces_member_affiliations
for delete
to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "initiatives_member_affiliations_delete_own"
on public.initiatives_member_affiliations;
create policy "initiatives_member_affiliations_delete_own"
on public.initiatives_member_affiliations
for delete
to authenticated
using (user_id = (select auth.uid()));

revoke all on table public.spaces_member_affiliations from anon, authenticated;
revoke all on table public.initiatives_member_affiliations from anon, authenticated;
grant select, insert, update, delete on table public.spaces_member_affiliations to authenticated;
grant select, insert, update, delete on table public.initiatives_member_affiliations to authenticated;

comment on table public.spaces_member_affiliations is
  'User-declared personal relationships with spaces. Members control public organization visibility.';
comment on table public.initiatives_member_affiliations is
  'User-declared personal relationships with initiatives. Members control public organization visibility.';
