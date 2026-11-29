-- Representatives add colleagues directly, and curators add or remove them.
--
-- Only the first representative needs a curator's approval. After that any
-- representative can add an existing account, which gets access at once.
-- Representatives can only remove themselves; curators and admins can remove
-- anyone. Only security definer functions write the representative tables.

-- Who added or removed whom, and failed additions. It also holds the daily
-- limit: adding by email reveals whether an account exists.
CREATE TABLE "public"."organization_representative_events" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "organization_id" "uuid" NOT NULL,
    "event" "text" NOT NULL,
    "actor_user_id" "uuid",
    "subject_user_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "organization_representative_events_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "organization_representative_events_event_check" CHECK (("event" = ANY (ARRAY['added'::"text", 'add_failed'::"text", 'removed'::"text"]))),
    CONSTRAINT "organization_representative_events_actor_user_id_fkey" FOREIGN KEY ("actor_user_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL,
    CONSTRAINT "organization_representative_events_subject_user_id_fkey" FOREIGN KEY ("subject_user_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL
);

ALTER TABLE "public"."organization_representative_events" OWNER TO "postgres";

CREATE INDEX "organization_representative_events_actor_idx" ON "public"."organization_representative_events" USING "btree" ("actor_user_id", "created_at" DESC);

CREATE INDEX "organization_representative_events_subject_idx" ON "public"."organization_representative_events" USING "btree" ("subject_user_id");

CREATE INDEX "organization_representative_events_organization_idx" ON "public"."organization_representative_events" USING "btree" ("organization_id", "created_at" DESC);

ALTER TABLE "public"."organization_representative_events" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "organization_representative_events_select_curator" ON "public"."organization_representative_events" FOR SELECT TO "authenticated" USING (( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role"));

REVOKE ALL ON TABLE "public"."organization_representative_events" FROM "anon", "authenticated";
GRANT SELECT ON TABLE "public"."organization_representative_events" TO "authenticated";
GRANT ALL ON TABLE "public"."organization_representative_events" TO "service_role";

CREATE FUNCTION "public"."add_organization_representative"("org_id" "uuid", "member_email" "text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  current_user_id uuid := (select auth.uid());
  is_curator boolean;
  entry_type text;
  entry_name text;
  new_user_id uuid;
begin
  if current_user_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  is_curator := coalesce((select private.has_role('curator'::public.app_role)), false);

  -- Lock the entry so a removal cannot interleave with this addition.
  select 'space', name into entry_type, entry_name
  from public.spaces
  where id = org_id and status = 'approved'
  for update;

  if entry_type is null then
    select 'initiative', name into entry_type, entry_name
    from public.initiatives
    where id = org_id and status = 'approved'
    for update;
  end if;

  -- Checked after the lock, so someone just removed cannot still add.
  if entry_type is null or not (is_curator or private.is_representative(org_id)) then
    raise exception 'Insufficient permissions' using errcode = '42501';
  end if;

  if not is_curator then
    -- One at a time per person, so parallel requests cannot pass the limit.
    perform pg_advisory_xact_lock(hashtextextended('add_representative:' || current_user_id::text, 0));

    if (
      select count(*)
      from public.organization_representative_events
      where actor_user_id = current_user_id
        and event in ('added', 'add_failed')
        and created_at > now() - interval '24 hours'
    ) >= 10 then
      return jsonb_build_object('status', 'limit_reached');
    end if;
  end if;

  select id
  into new_user_id
  from auth.users
  where lower(email) = lower(btrim(coalesce(member_email, '')))
    and email_confirmed_at is not null;

  -- Failures return instead of raising, so the attempt stays counted.
  if new_user_id is null then
    insert into public.organization_representative_events (organization_id, event, actor_user_id)
    values (org_id, 'add_failed', current_user_id);

    return jsonb_build_object('status', 'account_not_found');
  end if;

  if exists (select 1 from public.spaces_representatives where space_id = org_id and user_id = new_user_id)
    or exists (select 1 from public.initiatives_representatives where initiative_id = org_id and user_id = new_user_id)
  then
    insert into public.organization_representative_events (organization_id, event, actor_user_id, subject_user_id)
    values (org_id, 'add_failed', current_user_id, new_user_id);

    return jsonb_build_object('status', 'already_representative');
  end if;

  if entry_type = 'space' then
    insert into public.spaces_representatives (space_id, user_id, source, invited_by_user_id)
    values (org_id, new_user_id, case when is_curator then 'assignment' else 'invitation' end, current_user_id);

    update public.spaces_claims
    set
      status = 'approved',
      reviewed_by_user_id = current_user_id,
      reviewed_at = now(),
      review_note = 'Added as a representative.'
    where space_id = org_id
      and claimant_user_id = new_user_id
      and status in ('pending', 'needs_information');
  end if;

  if entry_type = 'initiative' then
    insert into public.initiatives_representatives (initiative_id, user_id, source, invited_by_user_id)
    values (org_id, new_user_id, case when is_curator then 'assignment' else 'invitation' end, current_user_id);

    update public.initiatives_claims
    set
      status = 'approved',
      reviewed_by_user_id = current_user_id,
      reviewed_at = now(),
      review_note = 'Added as a representative.'
    where initiative_id = org_id
      and claimant_user_id = new_user_id
      and status in ('pending', 'needs_information');
  end if;

  insert into public.organization_representative_events (organization_id, event, actor_user_id, subject_user_id)
  values (org_id, 'added', current_user_id, new_user_id);

  return jsonb_build_object('status', 'added', 'user_id', new_user_id, 'organization_name', entry_name);
end;
$$;

ALTER FUNCTION "public"."add_organization_representative"("org_id" "uuid", "member_email" "text") OWNER TO "postgres";

REVOKE ALL ON FUNCTION "public"."add_organization_representative"("org_id" "uuid", "member_email" "text") FROM PUBLIC, "anon";
GRANT EXECUTE ON FUNCTION "public"."add_organization_representative"("org_id" "uuid", "member_email" "text") TO "authenticated", "service_role";

CREATE FUNCTION "public"."remove_organization_representative"("org_id" "uuid", "member_user_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  current_user_id uuid := (select auth.uid());
begin
  if not coalesce((select private.has_role('curator'::public.app_role)), false) then
    raise exception 'Insufficient permissions' using errcode = '42501';
  end if;

  perform 1 from public.spaces where id = org_id for update;
  perform 1 from public.initiatives where id = org_id for update;

  delete from public.spaces_representatives
  where space_id = org_id and user_id = member_user_id;

  if not found then
    delete from public.initiatives_representatives
    where initiative_id = org_id and user_id = member_user_id;
  end if;

  if not found then
    raise exception 'Representative not found' using errcode = 'P0002';
  end if;

  -- As with claim replacement, their pending removal request is closed.
  update public.organization_removal_requests
  set
    status = 'rejected',
    reviewed_by_user_id = current_user_id,
    reviewed_at = now(),
    review_note = 'Closed because the person who asked no longer represents this organization.'
  where organization_id = org_id
    and requester_user_id = member_user_id
    and status = 'pending';

  insert into public.organization_representative_events (organization_id, event, actor_user_id, subject_user_id)
  values (org_id, 'removed', current_user_id, member_user_id);
end;
$$;

ALTER FUNCTION "public"."remove_organization_representative"("org_id" "uuid", "member_user_id" "uuid") OWNER TO "postgres";

REVOKE ALL ON FUNCTION "public"."remove_organization_representative"("org_id" "uuid", "member_user_id" "uuid") FROM PUBLIC, "anon";
GRANT EXECUTE ON FUNCTION "public"."remove_organization_representative"("org_id" "uuid", "member_user_id" "uuid") TO "authenticated", "service_role";
