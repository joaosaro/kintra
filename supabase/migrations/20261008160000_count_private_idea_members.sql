-- Idea memberships are always private, so counting only non-private rows kept
-- member_count at 0. Count every membership instead and repair existing rows.
CREATE OR REPLACE FUNCTION "private"."refresh_community_idea_counts"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public', 'private'
    AS $$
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

UPDATE public.community_ideas
SET member_count = (
  select count(*)::integer
  from public.community_idea_members
  where community_idea_members.idea_id = community_ideas.id
);
