-- Joiners need to see each other to connect. Memberships can now be visible to
-- fellow participants of the same idea (other joiners and the organizer).
-- Rows created under the old "private only" promise stay private until the
-- member opts in; organizers already chose to be shown to members.

ALTER TABLE public.community_idea_members
  DROP CONSTRAINT IF EXISTS community_idea_members_visibility_check;

ALTER TABLE public.community_idea_members
  ADD CONSTRAINT community_idea_members_visibility_check
  CHECK (visibility = ANY (ARRAY['private'::text, 'members'::text]));

ALTER TABLE public.community_idea_members
  ALTER COLUMN visibility SET DEFAULT 'members';

COMMENT ON TABLE public.community_idea_members IS
  'Idea participation records. Visibility "members" shows the row to fellow participants of the same idea; "private" shows it only to the member and curators.';

UPDATE public.community_idea_members AS members
SET visibility = 'members'
FROM public.community_ideas AS ideas
WHERE ideas.id = members.idea_id
  AND ideas.created_by = members.user_id;

CREATE OR REPLACE FUNCTION private.is_community_idea_participant(target_idea_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path TO ''
AS $$
  select exists (
    select 1
    from public.community_idea_members
    where community_idea_members.idea_id = target_idea_id
      and community_idea_members.user_id = (select auth.uid())
  ) or exists (
    select 1
    from public.community_ideas
    where community_ideas.id = target_idea_id
      and community_ideas.created_by = (select auth.uid())
  );
$$;

REVOKE ALL ON FUNCTION private.is_community_idea_participant(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_community_idea_participant(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION private.is_visible_community_idea_fellow(target_user_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path TO ''
AS $$
  select exists (
    select 1
    from public.community_idea_members
    where community_idea_members.user_id = target_user_id
      and community_idea_members.visibility = 'members'
      and private.is_community_idea_participant(community_idea_members.idea_id)
  );
$$;

REVOKE ALL ON FUNCTION private.is_visible_community_idea_fellow(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_visible_community_idea_fellow(uuid) TO authenticated;

DROP POLICY IF EXISTS community_idea_members_select_fellow ON public.community_idea_members;

CREATE POLICY community_idea_members_select_fellow
  ON public.community_idea_members
  FOR SELECT TO authenticated
  USING (
    visibility = 'members'
    AND private.is_community_idea_participant(idea_id)
  );

-- Avatars for visible fellow joiners.
DROP POLICY IF EXISTS profiles_select_community_idea_fellows ON public.profiles;

CREATE POLICY profiles_select_community_idea_fellows
  ON public.profiles
  FOR SELECT TO authenticated
  USING (private.is_visible_community_idea_fellow(id));

DROP POLICY IF EXISTS community_idea_members_update_own ON public.community_idea_members;

CREATE POLICY community_idea_members_update_own
  ON public.community_idea_members
  FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND visibility = ANY (ARRAY['private'::text, 'members'::text])
  );

-- The joined count is derived from membership rows instead of a cached column
-- that kept drifting. The seed account is not a person, so it never joins.
DELETE FROM public.community_idea_members
WHERE user_id = '00000000-0000-0000-0000-000000000101';

DROP TRIGGER IF EXISTS community_idea_members_refresh_counts ON public.community_idea_members;

ALTER TABLE public.community_ideas DROP COLUMN IF EXISTS member_count;

CREATE OR REPLACE FUNCTION private.refresh_community_idea_counts()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO 'public', 'private'
AS $$
declare
  target_idea_id uuid;
begin
  target_idea_id := coalesce(new.idea_id, old.idea_id);

  update public.community_ideas
  set update_count = (
    select count(*)::integer
    from public.community_idea_updates
    where community_idea_updates.idea_id = target_idea_id
      and community_idea_updates.is_hidden = false
  )
  where id = target_idea_id;

  return coalesce(new, old);
end;
$$;

-- Counts only; never exposes who joined. Limited to ideas the caller can read.
CREATE OR REPLACE FUNCTION public.community_idea_member_counts(idea_ids uuid[])
RETURNS TABLE (idea_id uuid, member_count integer)
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path TO ''
AS $$
  select ideas.id, count(members.id)::integer
  from public.community_ideas as ideas
  left join public.community_idea_members as members on members.idea_id = ideas.id
  where ideas.id = any(idea_ids)
    and (
      ideas.status = any(array['open', 'paused', 'launched'])
      or ideas.created_by = (select auth.uid())
      or private.has_role('curator'::public.app_role)
    )
  group by ideas.id;
$$;

REVOKE ALL ON FUNCTION public.community_idea_member_counts(uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.community_idea_member_counts(uuid[]) TO anon, authenticated;
