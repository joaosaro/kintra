-- Members choose which optional emails about their communities they receive.
-- Every change is kept, so a past choice can be shown. The latest row per kind
-- wins; no row means the default: reminders on, invitations off.
-- Not a column on profiles, because other signed-in users can read those rows.

CREATE TABLE "public"."contact_preference_events" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL PRIMARY KEY,
    "user_id" "uuid" NOT NULL REFERENCES "auth"."users"("id") ON DELETE CASCADE,
    "kind" "text" NOT NULL CHECK ("kind" IN ('reminders', 'invitations')),
    "enabled" boolean NOT NULL,
    "notice_version" "text" NOT NULL CHECK ("char_length"("notice_version") BETWEEN 1 AND 40),
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);

ALTER TABLE "public"."contact_preference_events" OWNER TO "postgres";

COMMENT ON TABLE "public"."contact_preference_events" IS 'Append-only record of each member''s email contact choices.';

CREATE INDEX "contact_preference_events_user_kind_idx" ON "public"."contact_preference_events" USING "btree" ("user_id", "kind", "created_at" DESC);

ALTER TABLE "public"."contact_preference_events" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "contact_preference_events_select_own" ON "public"."contact_preference_events" FOR SELECT TO "authenticated" USING ((( SELECT "auth"."uid"() AS "uid") = "user_id"));

CREATE POLICY "contact_preference_events_insert_own" ON "public"."contact_preference_events" FOR INSERT TO "authenticated" WITH CHECK ((( SELECT "auth"."uid"() AS "uid") = "user_id"));

REVOKE ALL ON TABLE "public"."contact_preference_events" FROM "anon", "authenticated";
GRANT SELECT ON TABLE "public"."contact_preference_events" TO "authenticated";
-- id and created_at are not granted, so a member cannot backdate a choice.
GRANT INSERT ("user_id", "kind", "enabled", "notice_version") ON TABLE "public"."contact_preference_events" TO "authenticated";
GRANT ALL ON TABLE "public"."contact_preference_events" TO "service_role";
