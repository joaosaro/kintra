-- Private idea participation must not create a public popularity or identity
-- signal. Future visible participation requires a separate consent design and
-- a documented small-count threshold.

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
        and community_idea_members.visibility <> 'private'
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

update public.community_ideas
set member_count = 0
where member_count <> 0;
