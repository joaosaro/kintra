create table if not exists public.community_ideas (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null check (char_length(title) between 1 and 120),
  summary text not null check (char_length(summary) between 20 and 240),
  description text not null check (char_length(description) between 40 and 4000),
  idea_type text not null default 'initiative'
    check (idea_type in ('space', 'initiative')),
  category text not null,
  city text not null check (char_length(city) between 1 and 120),
  neighborhood text,
  status text not null default 'pending_review'
    check (status in ('draft', 'pending_review', 'open', 'paused', 'launched', 'closed', 'rejected')),
  participation_needs text[] not null default '{}'
    check (
      participation_needs <@ array[
        'attend',
        'organize',
        'volunteer',
        'offer_space',
        'offer_skills'
      ]::text[]
    ),
  created_by uuid not null references auth.users(id) on delete cascade,
  creator_display_name text not null,
  organizer_visibility text not null default 'members'
    check (organizer_visibility in ('private', 'members', 'public')),
  member_count integer not null default 0 check (member_count >= 0),
  update_count integer not null default 0 check (update_count >= 0),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.community_idea_members (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid not null references public.community_ideas(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  participation_type text not null
    check (participation_type in ('attend', 'organize', 'volunteer', 'offer_space', 'offer_skills')),
  intro_note text,
  visibility text not null default 'members'
    check (visibility in ('private', 'members', 'public')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (idea_id, user_id)
);

create table if not exists public.community_idea_updates (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid not null references public.community_ideas(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  author_display_name text not null,
  body text not null check (char_length(body) between 5 and 1600),
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.community_idea_replies (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid not null references public.community_ideas(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  author_display_name text not null,
  body text not null check (char_length(body) between 5 and 1200),
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.community_idea_reports (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid not null references public.community_ideas(id) on delete cascade,
  reporter_id uuid references auth.users(id) on delete set null,
  target_type text not null check (target_type in ('idea', 'update', 'reply')),
  target_id uuid,
  reason text not null check (char_length(reason) between 5 and 1000),
  status text not null default 'open' check (status in ('open', 'reviewed', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.community_ideas
add column if not exists idea_type text not null default 'initiative';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'community_ideas_idea_type_check'
      and conrelid = 'public.community_ideas'::regclass
  ) then
    alter table public.community_ideas
    add constraint community_ideas_idea_type_check
    check (idea_type in ('space', 'initiative'));
  end if;
end;
$$;

create index if not exists community_ideas_status_updated_at_idx
on public.community_ideas(status, updated_at desc);

create index if not exists community_ideas_created_by_idx
on public.community_ideas(created_by);

create index if not exists community_ideas_idea_type_status_idx
on public.community_ideas(idea_type, status);

create index if not exists community_idea_members_user_id_idx
on public.community_idea_members(user_id);

create index if not exists community_idea_updates_idea_id_created_at_idx
on public.community_idea_updates(idea_id, created_at desc);

create index if not exists community_idea_replies_idea_id_created_at_idx
on public.community_idea_replies(idea_id, created_at);

drop trigger if exists community_ideas_set_updated_at on public.community_ideas;
create trigger community_ideas_set_updated_at
before update on public.community_ideas
for each row execute function private.set_updated_at();

drop trigger if exists community_idea_members_set_updated_at on public.community_idea_members;
create trigger community_idea_members_set_updated_at
before update on public.community_idea_members
for each row execute function private.set_updated_at();

drop trigger if exists community_idea_updates_set_updated_at on public.community_idea_updates;
create trigger community_idea_updates_set_updated_at
before update on public.community_idea_updates
for each row execute function private.set_updated_at();

drop trigger if exists community_idea_replies_set_updated_at on public.community_idea_replies;
create trigger community_idea_replies_set_updated_at
before update on public.community_idea_replies
for each row execute function private.set_updated_at();

drop trigger if exists community_idea_reports_set_updated_at on public.community_idea_reports;
create trigger community_idea_reports_set_updated_at
before update on public.community_idea_reports
for each row execute function private.set_updated_at();

create or replace function private.refresh_community_idea_counts()
returns trigger
language plpgsql
security definer
set search_path = public, private
as $$
declare
  target_idea_id uuid;
begin
  target_idea_id := coalesce(new.idea_id, old.idea_id);

  update public.community_ideas
  set
    member_count = (
      select count(*)::integer
      from public.community_idea_members
      where community_idea_members.idea_id = target_idea_id
    ),
    update_count = (
      select count(*)::integer
      from public.community_idea_updates
      where community_idea_updates.idea_id = target_idea_id
        and community_idea_updates.is_hidden = false
    )
  where id = target_idea_id;

  return coalesce(new, old);
end;
$$;

revoke all on function private.refresh_community_idea_counts() from public;

drop trigger if exists community_idea_members_refresh_counts on public.community_idea_members;
create trigger community_idea_members_refresh_counts
after insert or update or delete on public.community_idea_members
for each row execute function private.refresh_community_idea_counts();

drop trigger if exists community_idea_updates_refresh_counts on public.community_idea_updates;
create trigger community_idea_updates_refresh_counts
after insert or update or delete on public.community_idea_updates
for each row execute function private.refresh_community_idea_counts();

alter table public.community_ideas enable row level security;
alter table public.community_idea_members enable row level security;
alter table public.community_idea_updates enable row level security;
alter table public.community_idea_replies enable row level security;
alter table public.community_idea_reports enable row level security;

drop policy if exists "community_ideas_select_public" on public.community_ideas;
create policy "community_ideas_select_public"
on public.community_ideas
for select
to anon, authenticated
using (status in ('open', 'paused', 'launched'));

drop policy if exists "community_ideas_select_owner" on public.community_ideas;
create policy "community_ideas_select_owner"
on public.community_ideas
for select
to authenticated
using (created_by = (select auth.uid()));

drop policy if exists "community_ideas_select_curator" on public.community_ideas;
create policy "community_ideas_select_curator"
on public.community_ideas
for select
to authenticated
using (private.has_role('curator'::public.app_role));

drop policy if exists "community_ideas_insert_own" on public.community_ideas;
create policy "community_ideas_insert_own"
on public.community_ideas
for insert
to authenticated
with check (
  created_by = (select auth.uid())
  and status in ('draft', 'pending_review')
);

drop policy if exists "community_ideas_update_owner" on public.community_ideas;
create policy "community_ideas_update_owner"
on public.community_ideas
for update
to authenticated
using (
  created_by = (select auth.uid())
  and status in ('draft', 'pending_review')
)
with check (
  created_by = (select auth.uid())
  and status in ('draft', 'pending_review')
);

drop policy if exists "community_ideas_update_curator" on public.community_ideas;
create policy "community_ideas_update_curator"
on public.community_ideas
for update
to authenticated
using (private.has_role('curator'::public.app_role))
with check (private.has_role('curator'::public.app_role));

drop policy if exists "community_idea_members_select_visible" on public.community_idea_members;
create policy "community_idea_members_select_visible"
on public.community_idea_members
for select
to anon, authenticated
using (
  visibility = 'public'
  and exists (
    select 1
    from public.community_ideas
    where community_ideas.id = community_idea_members.idea_id
      and community_ideas.status in ('open', 'paused', 'launched')
  )
);

drop policy if exists "community_idea_members_select_own" on public.community_idea_members;
create policy "community_idea_members_select_own"
on public.community_idea_members
for select
to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "community_idea_members_select_owner" on public.community_idea_members;
create policy "community_idea_members_select_owner"
on public.community_idea_members
for select
to authenticated
using (
  exists (
    select 1
    from public.community_ideas
    where community_ideas.id = community_idea_members.idea_id
      and community_ideas.created_by = (select auth.uid())
  )
);

drop policy if exists "community_idea_members_select_curator" on public.community_idea_members;
create policy "community_idea_members_select_curator"
on public.community_idea_members
for select
to authenticated
using (private.has_role('curator'::public.app_role));

drop policy if exists "community_idea_members_insert_own" on public.community_idea_members;
create policy "community_idea_members_insert_own"
on public.community_idea_members
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.community_ideas
    where community_ideas.id = community_idea_members.idea_id
      and community_ideas.status in ('open', 'paused', 'launched')
  )
);

drop policy if exists "community_idea_members_update_own" on public.community_idea_members;
create policy "community_idea_members_update_own"
on public.community_idea_members
for update
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "community_idea_members_delete_own" on public.community_idea_members;
create policy "community_idea_members_delete_own"
on public.community_idea_members
for delete
to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "community_idea_updates_select_public" on public.community_idea_updates;
create policy "community_idea_updates_select_public"
on public.community_idea_updates
for select
to anon, authenticated
using (
  is_hidden = false
  and exists (
    select 1
    from public.community_ideas
    where community_ideas.id = community_idea_updates.idea_id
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
  and exists (
    select 1
    from public.community_ideas
    where community_ideas.id = community_idea_updates.idea_id
      and community_ideas.created_by = (select auth.uid())
      and community_ideas.status in ('open', 'paused', 'launched')
  )
);

drop policy if exists "community_idea_updates_update_curator" on public.community_idea_updates;
create policy "community_idea_updates_update_curator"
on public.community_idea_updates
for update
to authenticated
using (private.has_role('curator'::public.app_role))
with check (private.has_role('curator'::public.app_role));

drop policy if exists "community_idea_replies_select_public" on public.community_idea_replies;
create policy "community_idea_replies_select_public"
on public.community_idea_replies
for select
to anon, authenticated
using (
  is_hidden = false
  and exists (
    select 1
    from public.community_ideas
    where community_ideas.id = community_idea_replies.idea_id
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
          where community_idea_members.idea_id = community_idea_replies.idea_id
            and community_idea_members.user_id = (select auth.uid())
        )
      )
  )
);

drop policy if exists "community_idea_replies_update_curator" on public.community_idea_replies;
create policy "community_idea_replies_update_curator"
on public.community_idea_replies
for update
to authenticated
using (private.has_role('curator'::public.app_role))
with check (private.has_role('curator'::public.app_role));

drop policy if exists "community_idea_reports_insert_authenticated" on public.community_idea_reports;
create policy "community_idea_reports_insert_authenticated"
on public.community_idea_reports
for insert
to authenticated
with check (reporter_id = (select auth.uid()));

drop policy if exists "community_idea_reports_select_curator" on public.community_idea_reports;
create policy "community_idea_reports_select_curator"
on public.community_idea_reports
for select
to authenticated
using (private.has_role('curator'::public.app_role));

drop policy if exists "community_idea_reports_update_curator" on public.community_idea_reports;
create policy "community_idea_reports_update_curator"
on public.community_idea_reports
for update
to authenticated
using (private.has_role('curator'::public.app_role))
with check (private.has_role('curator'::public.app_role));

revoke all on table public.community_ideas from anon, authenticated;
revoke all on table public.community_idea_members from anon, authenticated;
revoke all on table public.community_idea_updates from anon, authenticated;
revoke all on table public.community_idea_replies from anon, authenticated;
revoke all on table public.community_idea_reports from anon, authenticated;

grant select on table public.community_ideas to anon;
grant select on table public.community_idea_members to anon;
grant select on table public.community_idea_updates to anon;
grant select on table public.community_idea_replies to anon;

grant select, insert, update on table public.community_ideas to authenticated;
grant select, insert, update, delete on table public.community_idea_members to authenticated;
grant select, insert, update on table public.community_idea_updates to authenticated;
grant select, insert, update on table public.community_idea_replies to authenticated;
grant select, insert, update on table public.community_idea_reports to authenticated;

comment on table public.community_ideas is
  'Moderated community ideas that members can start and others can join before they become formal directory entries.';
comment on table public.community_idea_members is
  'Member participation records for community ideas with user-controlled visibility.';
comment on table public.community_idea_updates is
  'Organizer updates for approved community ideas.';
comment on table public.community_idea_replies is
  'Member replies and availability notes for approved community ideas.';
comment on table public.community_idea_reports is
  'User reports for idea content requiring curator attention.';
