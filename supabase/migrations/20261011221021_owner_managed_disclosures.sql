-- Let verified organization owners set their own political alignment and
-- religious affiliation disclosures. Owners still cannot change status, slug,
-- acronym, ownership, or the submitter.

CREATE OR REPLACE FUNCTION "private"."protect_owner_managed_fields"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
begin
  if
    old.owner_user_id = (select auth.uid())
    and not (select private.has_role('curator'::public.app_role))
    and current_setting('kintrae.ownership_operation', true) is distinct from 'true'
    and (
      new.owner_user_id is distinct from old.owner_user_id
      or new.status is distinct from old.status
      or new.slug is distinct from old.slug
      or new.acronym is distinct from old.acronym
      or new.submitter_id is distinct from old.submitter_id
    )
  then
    raise exception 'Organization owners cannot update protected fields';
  end if;

  return new;
end;
$$;
