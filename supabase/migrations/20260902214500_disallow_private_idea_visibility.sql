-- Ideas can be members-only or public; private visibility is only for member records.
-- Ideas imported without an explicit owner default to Kintrae Community.

update public.community_ideas
set
  organizer_visibility = 'members',
  updated_at = now()
where organizer_visibility = 'private';

alter table public.community_ideas
alter column created_by set default '00000000-0000-0000-0000-000000000101'::uuid;

alter table public.community_ideas
alter column creator_display_name set default 'Kintrae Community';

alter table public.community_ideas
drop constraint if exists community_ideas_organizer_visibility_check;

alter table public.community_ideas
add constraint community_ideas_organizer_visibility_check
check (organizer_visibility in ('members', 'public'));
