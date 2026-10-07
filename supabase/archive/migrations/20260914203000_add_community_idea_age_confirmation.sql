alter table public.community_ideas
add column if not exists public_posting_age_confirmed_at timestamptz;

alter table public.community_idea_members
add column if not exists public_posting_age_confirmed_at timestamptz;

alter table public.community_idea_updates
add column if not exists public_posting_age_confirmed_at timestamptz;

alter table public.community_idea_replies
add column if not exists public_posting_age_confirmed_at timestamptz;

update public.community_ideas
set public_posting_age_confirmed_at = coalesce(public_posting_age_confirmed_at, created_at)
where public_posting_age_confirmed_at is null;

update public.community_idea_members
set public_posting_age_confirmed_at = coalesce(public_posting_age_confirmed_at, created_at);

update public.community_idea_updates
set public_posting_age_confirmed_at = coalesce(public_posting_age_confirmed_at, created_at);

update public.community_idea_replies
set public_posting_age_confirmed_at = coalesce(public_posting_age_confirmed_at, created_at);

alter table public.community_ideas
drop constraint if exists community_ideas_public_posting_age_confirmed_check;

alter table public.community_ideas
add constraint community_ideas_public_posting_age_confirmed_check
check (
  status not in ('open', 'paused', 'launched')
  or public_posting_age_confirmed_at is not null
);

alter table public.community_idea_members
drop constraint if exists community_idea_members_public_posting_age_confirmed_check;

alter table public.community_idea_members
add constraint community_idea_members_public_posting_age_confirmed_check
check (public_posting_age_confirmed_at is not null);

alter table public.community_idea_updates
drop constraint if exists community_idea_updates_public_posting_age_confirmed_check;

alter table public.community_idea_updates
add constraint community_idea_updates_public_posting_age_confirmed_check
check (public_posting_age_confirmed_at is not null);

alter table public.community_idea_replies
drop constraint if exists community_idea_replies_public_posting_age_confirmed_check;

alter table public.community_idea_replies
add constraint community_idea_replies_public_posting_age_confirmed_check
check (public_posting_age_confirmed_at is not null);

drop policy if exists "community_ideas_insert_own" on public.community_ideas;
create policy "community_ideas_insert_own"
on public.community_ideas
for insert
to authenticated
with check (
  created_by = (select auth.uid())
  and status in ('draft', 'pending_review', 'open')
  and (
    status not in ('open', 'paused', 'launched')
    or public_posting_age_confirmed_at is not null
  )
);

drop policy if exists "community_ideas_update_owner" on public.community_ideas;
create policy "community_ideas_update_owner"
on public.community_ideas
for update
to authenticated
using (
  created_by = (select auth.uid())
  and status in ('draft', 'pending_review', 'open', 'paused')
)
with check (
  created_by = (select auth.uid())
  and status in ('draft', 'pending_review', 'open', 'paused')
  and (
    status not in ('open', 'paused', 'launched')
    or public_posting_age_confirmed_at is not null
  )
);

drop policy if exists "community_idea_members_insert_own" on public.community_idea_members;
create policy "community_idea_members_insert_own"
on public.community_idea_members
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and public_posting_age_confirmed_at is not null
  and exists (
    select 1
    from public.community_ideas
    where community_ideas.id = community_idea_members.idea_id
      and community_ideas.status in ('open', 'paused', 'launched')
  )
);

drop policy if exists "community_idea_updates_insert_owner" on public.community_idea_updates;
create policy "community_idea_updates_insert_owner"
on public.community_idea_updates
for insert
to authenticated
with check (
  author_id = (select auth.uid())
  and public_posting_age_confirmed_at is not null
  and exists (
    select 1
    from public.community_ideas
    where community_ideas.id = community_idea_updates.idea_id
      and community_ideas.created_by = (select auth.uid())
      and community_ideas.status in ('open', 'paused', 'launched')
  )
);

drop policy if exists "community_idea_replies_insert_member" on public.community_idea_replies;
create policy "community_idea_replies_insert_member"
on public.community_idea_replies
for insert
to authenticated
with check (
  author_id = (select auth.uid())
  and public_posting_age_confirmed_at is not null
  and exists (
    select 1
    from public.community_ideas
    where community_ideas.id = community_idea_replies.idea_id
      and community_ideas.status in ('open', 'paused', 'launched')
      and (
        community_ideas.created_by = (select auth.uid())
        or exists (
          select 1
          from public.community_idea_members
          where community_idea_members.idea_id = community_ideas.id
            and community_idea_members.user_id = (select auth.uid())
        )
      )
  )
);

comment on column public.community_ideas.public_posting_age_confirmed_at is
  'Timestamp of the 18+ public-posting confirmation for public community idea publication.';

comment on column public.community_idea_members.public_posting_age_confirmed_at is
  'Timestamp of the 18+ public-posting confirmation for visible community idea participation.';

comment on column public.community_idea_updates.public_posting_age_confirmed_at is
  'Timestamp of the 18+ public-posting confirmation for organizer updates.';

comment on column public.community_idea_replies.public_posting_age_confirmed_at is
  'Timestamp of the 18+ public-posting confirmation for member replies.';
