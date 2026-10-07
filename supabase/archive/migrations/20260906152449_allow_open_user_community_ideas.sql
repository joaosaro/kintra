alter table public.community_ideas
alter column status set default 'open';

update public.community_ideas
set status = 'open'
where status = 'pending_review';

drop policy if exists "community_ideas_insert_own" on public.community_ideas;
create policy "community_ideas_insert_own"
on public.community_ideas
for insert
to authenticated
with check (
  created_by = (select auth.uid())
  and status in ('draft', 'pending_review', 'open')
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
);
