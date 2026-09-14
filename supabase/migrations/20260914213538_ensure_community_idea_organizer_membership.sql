insert into public.community_idea_members (
  idea_id,
  user_id,
  display_name,
  participation_type,
  visibility,
  public_posting_age_confirmed_at
)
select
  ideas.id,
  ideas.created_by,
  ideas.creator_display_name,
  'organize',
  'private',
  coalesce(ideas.public_posting_age_confirmed_at, ideas.created_at)
from public.community_ideas as ideas
where not exists (
  select 1
  from public.community_idea_members as members
  where members.idea_id = ideas.id
    and members.user_id = ideas.created_by
);
