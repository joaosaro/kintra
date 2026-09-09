-- KIN-27: immediate privacy containment for affiliations and idea memberships.

alter table public.spaces_member_affiliations
  alter column visibility set default 'private';
alter table public.initiatives_member_affiliations
  alter column visibility set default 'private';
alter table public.community_idea_members
  alter column visibility set default 'private';

update public.spaces_member_affiliations
set visibility = 'private'
where visibility <> 'private';

update public.initiatives_member_affiliations
set visibility = 'private'
where visibility <> 'private';

update public.community_idea_members
set visibility = 'private'
where visibility <> 'private';

alter table public.community_idea_members
  drop constraint if exists community_idea_members_visibility_check;
alter table public.community_idea_members
  add constraint community_idea_members_visibility_check
  check (visibility = 'private');

drop policy if exists "spaces_member_affiliations_select_public_org_page"
on public.spaces_member_affiliations;
drop policy if exists "spaces_member_affiliations_select_owner"
on public.spaces_member_affiliations;
drop policy if exists "initiatives_member_affiliations_select_public_org_page"
on public.initiatives_member_affiliations;
drop policy if exists "initiatives_member_affiliations_select_owner"
on public.initiatives_member_affiliations;
drop policy if exists "profiles_select_visible_member_affiliations"
on public.profiles;
drop policy if exists "profiles_select_privileged_member_affiliations"
on public.profiles;

drop policy if exists "community_idea_members_select_visible"
on public.community_idea_members;
drop policy if exists "community_idea_members_select_owner"
on public.community_idea_members;

drop policy if exists "spaces_member_affiliations_insert_own"
on public.spaces_member_affiliations;
create policy "spaces_member_affiliations_insert_own"
on public.spaces_member_affiliations
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and visibility = 'private'
  and exists (
    select 1
    from public.public_directory_entries
    where public_directory_entries.id = spaces_member_affiliations.space_id
      and public_directory_entries.entry_type = 'space'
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
  and visibility = 'private'
  and exists (
    select 1
    from public.public_directory_entries
    where public_directory_entries.id = initiatives_member_affiliations.initiative_id
      and public_directory_entries.entry_type = 'initiative'
  )
);

drop policy if exists "spaces_member_affiliations_update_own"
on public.spaces_member_affiliations;
create policy "spaces_member_affiliations_update_own"
on public.spaces_member_affiliations
for update
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()) and visibility = 'private');

drop policy if exists "initiatives_member_affiliations_update_own"
on public.initiatives_member_affiliations;
create policy "initiatives_member_affiliations_update_own"
on public.initiatives_member_affiliations
for update
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()) and visibility = 'private');

drop policy if exists "community_idea_members_insert_own"
on public.community_idea_members;
create policy "community_idea_members_insert_own"
on public.community_idea_members
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and visibility = 'private'
  and exists (
    select 1
    from public.community_ideas
    where community_ideas.id = community_idea_members.idea_id
      and community_ideas.status in ('open', 'paused', 'launched')
  )
);

drop policy if exists "community_idea_members_update_own"
on public.community_idea_members;
create policy "community_idea_members_update_own"
on public.community_idea_members
for update
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()) and visibility = 'private');

revoke select on table public.community_idea_members from anon;

comment on table public.spaces_member_affiliations is
  'Private user-declared relationships with spaces. Non-private audiences are disabled pending versioned explicit consent.';
comment on table public.initiatives_member_affiliations is
  'Private user-declared relationships with initiatives. Non-private audiences are disabled pending versioned explicit consent.';
comment on table public.community_idea_members is
  'Private idea participation records. Non-private audiences are disabled pending redesigned consent controls.';
