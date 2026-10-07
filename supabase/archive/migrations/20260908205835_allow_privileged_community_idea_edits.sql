-- Keep moderation edits available for every idea lifecycle state. Admins pass
-- this check because private.has_role compares role rank.
drop policy if exists "community_ideas_select_curator" on public.community_ideas;
create policy "community_ideas_select_curator"
on public.community_ideas
for select
to authenticated
using ((select private.has_role('curator'::public.app_role)));

drop policy if exists "community_ideas_update_curator" on public.community_ideas;
create policy "community_ideas_update_curator"
on public.community_ideas
for update
to authenticated
using ((select private.has_role('curator'::public.app_role)))
with check ((select private.has_role('curator'::public.app_role)));
