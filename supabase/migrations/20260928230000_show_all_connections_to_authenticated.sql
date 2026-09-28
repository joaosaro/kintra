-- Signed-in members can see every organization connection and its member profile.
-- Anonymous visitors still have no select policy for affiliation records.
drop policy if exists "spaces_member_affiliations_select_authenticated"
on public.spaces_member_affiliations;
create policy "spaces_member_affiliations_select_authenticated"
on public.spaces_member_affiliations
for select
to authenticated
using (true);

drop policy if exists "initiatives_member_affiliations_select_authenticated"
on public.initiatives_member_affiliations;
create policy "initiatives_member_affiliations_select_authenticated"
on public.initiatives_member_affiliations
for select
to authenticated
using (true);

drop policy if exists "profiles_select_member_affiliations_authenticated"
on public.profiles;
create policy "profiles_select_member_affiliations_authenticated"
on public.profiles
for select
to authenticated
using (
  exists (
    select 1
    from public.spaces_member_affiliations
    where spaces_member_affiliations.user_id = profiles.id
  )
  or exists (
    select 1
    from public.initiatives_member_affiliations
    where initiatives_member_affiliations.user_id = profiles.id
  )
);
