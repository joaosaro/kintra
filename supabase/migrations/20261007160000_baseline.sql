-- Baseline of the production schema on 2026-10-07 (supabase db dump --linked).
--
-- Replaces the earlier migration files, whose history had drifted from the
-- production database (archived in supabase/migrations/archive/). Production
-- already has this schema: this version is recorded there as applied with
-- `supabase migration repair`, so it only runs on fresh databases (local,
-- preview, or a restore).
--
-- `supabase db dump` skips Supabase-managed schemas, so the objects this
-- project creates in auth, storage, and cron are appended at the end.

-- Objects below are created without Supabase's default broad grants; the
-- dump's explicit GRANT and ALTER DEFAULT PRIVILEGES statements then restore
-- production's exact privileges (earlier migrations revoked most defaults).
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated, service_role;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated, service_role;
alter default privileges for role postgres in schema public revoke all on functions from anon, authenticated, service_role;




SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;


CREATE EXTENSION IF NOT EXISTS "pg_cron" WITH SCHEMA "pg_catalog";






CREATE SCHEMA IF NOT EXISTS "private";


ALTER SCHEMA "private" OWNER TO "postgres";


COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "pg_trgm" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "supabase_vault" WITH SCHEMA "vault";






CREATE EXTENSION IF NOT EXISTS "unaccent" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";






CREATE TYPE "public"."app_role" AS ENUM (
    'member',
    'curator',
    'admin'
);


ALTER TYPE "public"."app_role" OWNER TO "postgres";


CREATE TYPE "public"."data_rights_request_status" AS ENUM (
    'received',
    'identity_pending',
    'verified',
    'in_progress',
    'fulfilled',
    'partially_fulfilled',
    'refused',
    'withdrawn'
);


ALTER TYPE "public"."data_rights_request_status" OWNER TO "postgres";


CREATE TYPE "public"."data_rights_request_type" AS ENUM (
    'access',
    'rectification',
    'erasure',
    'restriction',
    'objection',
    'portability'
);


ALTER TYPE "public"."data_rights_request_type" OWNER TO "postgres";


CREATE TYPE "public"."legal_notice_kind" AS ENUM (
    'illegal_content',
    'copyright',
    'image_rights'
);


ALTER TYPE "public"."legal_notice_kind" OWNER TO "postgres";


CREATE TYPE "public"."legal_notice_status" AS ENUM (
    'received',
    'assessing',
    'actioned',
    'no_action',
    'escalated'
);


ALTER TYPE "public"."legal_notice_status" OWNER TO "postgres";


CREATE TYPE "public"."organization_claim_status" AS ENUM (
    'pending',
    'needs_information',
    'approved',
    'rejected',
    'withdrawn'
);


ALTER TYPE "public"."organization_claim_status" OWNER TO "postgres";


CREATE TYPE "public"."public_position_status" AS ENUM (
    'unknown',
    'no_stated_public_position',
    'has_stated_public_position'
);


ALTER TYPE "public"."public_position_status" OWNER TO "postgres";


CREATE TYPE "public"."religious_affiliation_status" AS ENUM (
    'non_religious',
    'faith_based',
    'official_affiliation'
);


ALTER TYPE "public"."religious_affiliation_status" OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."admin_list_role_change_audit"("result_limit" integer DEFAULT 20) RETURNS TABLE("id" "uuid", "target_user_id" "uuid", "target_display_name" "text", "target_email" "text", "previous_role" "public"."app_role", "new_role" "public"."app_role", "changed_by_user_id" "uuid", "changed_by_display_name" "text", "changed_by_email" "text", "created_at" timestamp with time zone)
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  effective_limit integer := least(greatest(coalesce(result_limit, 20), 1), 100);
begin
  if not (select private.has_role('admin'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  return query
  select
    audit.id,
    audit.target_user_id,
    target_profiles.display_name,
    coalesce(target_users.email, '')::text as target_email,
    audit.previous_role,
    audit.new_role,
    audit.changed_by_user_id,
    actor_profiles.display_name,
    coalesce(actor_users.email, '')::text as changed_by_email,
    audit.created_at
  from public.role_change_audit as audit
  join auth.users as target_users
    on target_users.id = audit.target_user_id
  join public.profiles as target_profiles
    on target_profiles.id = audit.target_user_id
  join auth.users as actor_users
    on actor_users.id = audit.changed_by_user_id
  join public.profiles as actor_profiles
    on actor_profiles.id = audit.changed_by_user_id
  order by audit.created_at desc
  limit effective_limit;
end;
$$;


ALTER FUNCTION "private"."admin_list_role_change_audit"("result_limit" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."admin_list_team_join_requests"("result_limit" integer DEFAULT 100) RETURNS TABLE("id" "uuid", "user_id" "uuid", "display_name" "text", "email" "text", "interests" "text"[], "message" "text", "status" "text", "created_at" timestamp with time zone, "updated_at" timestamp with time zone)
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if not (select private.has_role('admin'::public.app_role)) then
    raise exception 'Forbidden';
  end if;

  return query
  select
    team_join_requests.id,
    team_join_requests.user_id,
    profiles.display_name,
    users.email::text,
    team_join_requests.interests,
    team_join_requests.message,
    team_join_requests.status,
    team_join_requests.created_at,
    team_join_requests.updated_at
  from public.team_join_requests
  left join public.profiles
    on profiles.id = team_join_requests.user_id
  left join auth.users
    on users.id = team_join_requests.user_id
  order by
    case team_join_requests.status
      when 'new' then 1
      when 'contacted' then 2
      else 3
    end,
    team_join_requests.created_at desc
  limit greatest(1, least(coalesce(result_limit, 100), 200));
end;
$$;


ALTER FUNCTION "private"."admin_list_team_join_requests"("result_limit" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."admin_list_users"("search_query" "text" DEFAULT NULL::"text", "role_filter" "public"."app_role" DEFAULT NULL::"public"."app_role", "result_limit" integer DEFAULT 50) RETURNS TABLE("user_id" "uuid", "display_name" "text", "email" "text", "role" "public"."app_role", "created_at" timestamp with time zone, "last_role_changed_at" timestamp with time zone)
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  normalized_query text := nullif(btrim(search_query), '');
  effective_limit integer := least(greatest(coalesce(result_limit, 50), 1), 200);
begin
  if not (select private.has_role('admin'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  return query
  select
    user_roles.user_id,
    profiles.display_name,
    coalesce(users.email, '')::text as email,
    user_roles.role,
    users.created_at,
    last_change.created_at as last_role_changed_at
  from public.user_roles
  join auth.users
    on users.id = user_roles.user_id
  left join public.profiles as profiles
    on profiles.id = user_roles.user_id
  left join lateral (
    select role_change_audit.created_at
    from public.role_change_audit
    where role_change_audit.target_user_id = user_roles.user_id
    order by role_change_audit.created_at desc
    limit 1
  ) as last_change on true
  where
    (role_filter is null or user_roles.role = role_filter)
    and (
      normalized_query is null
      or coalesce(profiles.display_name, '') ilike '%' || normalized_query || '%'
      or coalesce(users.email, '') ilike '%' || normalized_query || '%'
    )
  order by
    lower(coalesce(nullif(btrim(profiles.display_name), ''), users.email, '')),
    lower(coalesce(users.email, ''))
  limit effective_limit;
end;
$$;


ALTER FUNCTION "private"."admin_list_users"("search_query" "text", "role_filter" "public"."app_role", "result_limit" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."admin_set_user_role"("target_user_id" "uuid", "next_role" "text") RETURNS TABLE("user_id" "uuid", "role" "public"."app_role", "changed_at" timestamp with time zone)
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  actor_id uuid := (select auth.uid());
  current_role public.app_role;
  normalized_next_role text := lower(nullif(btrim(next_role), ''));
  validated_next_role public.app_role;
begin
  if actor_id is null then
    raise exception 'Authentication required';
  end if;

  if not (select private.has_role('admin'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  if target_user_id = actor_id then
    raise exception 'Cannot change your own role';
  end if;

  validated_next_role := case normalized_next_role
    when 'member' then 'member'::public.app_role
    when 'curator' then 'curator'::public.app_role
    when 'admin' then 'admin'::public.app_role
    else null
  end;

  if validated_next_role is null then
    raise exception 'Invalid role';
  end if;

  select user_roles.role
  into current_role
  from public.user_roles
  where user_roles.user_id = target_user_id;

  if current_role is null then
    raise exception 'User role not found';
  end if;

  if current_role = validated_next_role then
    raise exception 'Role is already set';
  end if;

  update public.user_roles
  set
    role = validated_next_role,
    updated_at = now()
  where user_roles.user_id = target_user_id
  returning user_roles.user_id, user_roles.role, user_roles.updated_at
  into user_id, role, changed_at;

  if user_id is null then
    raise exception 'User role update failed';
  end if;

  insert into public.role_change_audit (
    target_user_id,
    previous_role,
    new_role,
    changed_by_user_id
  )
  values (
    target_user_id,
    current_role,
    validated_next_role,
    actor_id
  );

  return next;
end;
$$;


ALTER FUNCTION "private"."admin_set_user_role"("target_user_id" "uuid", "next_role" "text") OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."initiatives" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "slug" "text",
    "name" "text" NOT NULL,
    "acronym" "text",
    "owner_user_id" "uuid",
    "status" "text" DEFAULT 'pending_review'::"text" NOT NULL,
    "primary_category" "text",
    "categories" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "neighborhood" "text" DEFAULT ''::"text" NOT NULL,
    "city" "text" DEFAULT 'Lisbon'::"text" NOT NULL,
    "short_description" "text" DEFAULT ''::"text" NOT NULL,
    "description" "text" DEFAULT ''::"text" NOT NULL,
    "entrance_criteria" "text",
    "organization_legal_form" "text",
    "address" "text" DEFAULT ''::"text" NOT NULL,
    "postal_code" "text" DEFAULT ''::"text" NOT NULL,
    "website_url" "text",
    "email" "text",
    "contact_email" "text" DEFAULT ''::"text" NOT NULL,
    "phone" "text",
    "location_visibility" "text",
    "latitude" double precision,
    "longitude" double precision,
    "tags" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "quote" "text",
    "activity_label" "text",
    "hours_label" "text",
    "activities" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "support_options" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "recommendations" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "submitter_id" "uuid",
    "submitter_relationship" "text" DEFAULT ''::"text" NOT NULL,
    "source_url" "text",
    "supporting_note" "text",
    "submitted_at" timestamp with time zone,
    "public_position_status" "public"."public_position_status",
    "public_position_text" "text",
    "religious_affiliation_status" "public"."religious_affiliation_status",
    "religious_affiliation_text" "text",
    "logo_object_path" "text",
    "logo_original_name" "text",
    "logo_mime_type" "text",
    "logo_byte_size" bigint,
    "is_umbrella" boolean DEFAULT false NOT NULL,
    "umbrella_space_id" "uuid",
    "umbrella_initiative_id" "uuid",
    "umbrella_relationship_label" "text",
    "umbrella_sort_order" integer DEFAULT 0 NOT NULL,
    "umbrella_aliases" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "umbrella_organization_id" "uuid",
    "search_vector" "tsvector",
    "search_name" "text",
    CONSTRAINT "initiatives_latitude_check" CHECK ((("latitude" IS NULL) OR (("latitude" >= ('-90'::integer)::double precision) AND ("latitude" <= (90)::double precision)))),
    CONSTRAINT "initiatives_location_visibility_check" CHECK ((("location_visibility" IS NULL) OR ("location_visibility" = ANY (ARRAY['exact'::"text", 'approximate'::"text", 'neighborhood_only'::"text"])))),
    CONSTRAINT "initiatives_logo_byte_size_check" CHECK ((("logo_byte_size" IS NULL) OR ("logo_byte_size" > 0))),
    CONSTRAINT "initiatives_longitude_check" CHECK ((("longitude" IS NULL) OR (("longitude" >= ('-180'::integer)::double precision) AND ("longitude" <= (180)::double precision)))),
    CONSTRAINT "initiatives_one_umbrella_parent" CHECK ((((("umbrella_space_id" IS NULL))::integer + (("umbrella_initiative_id" IS NULL))::integer) >= 1)),
    CONSTRAINT "initiatives_organization_legal_form_check" CHECK ((("organization_legal_form" IS NULL) OR ("organization_legal_form" = ANY (ARRAY['association'::"text", 'cooperative'::"text", 'informal'::"text"])))),
    CONSTRAINT "initiatives_primary_category_check" CHECK ((("primary_category" IS NULL) OR ("primary_category" = ANY (ARRAY['food'::"text", 'culture'::"text", 'environment'::"text", 'housing'::"text", 'education'::"text", 'boardgames'::"text", 'mobility'::"text", 'leisure'::"text", 'health'::"text", 'sports'::"text", 'other'::"text"])))),
    CONSTRAINT "initiatives_status_check" CHECK (("status" = ANY (ARRAY['pending_review'::"text", 'approved'::"text", 'rejected'::"text", 'archived'::"text"])))
);


ALTER TABLE "public"."initiatives" OWNER TO "postgres";


COMMENT ON TABLE "public"."initiatives" IS 'Independent records for initiatives, networks, programs, or purpose-led participation paths.';



CREATE TABLE IF NOT EXISTS "public"."spaces" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "slug" "text",
    "name" "text" NOT NULL,
    "acronym" "text",
    "owner_user_id" "uuid",
    "status" "text" DEFAULT 'pending_review'::"text" NOT NULL,
    "primary_category" "text",
    "categories" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "neighborhood" "text" DEFAULT ''::"text" NOT NULL,
    "city" "text" DEFAULT 'Lisbon'::"text" NOT NULL,
    "short_description" "text" DEFAULT ''::"text" NOT NULL,
    "description" "text" DEFAULT ''::"text" NOT NULL,
    "entrance_criteria" "text",
    "organization_legal_form" "text",
    "address" "text" DEFAULT ''::"text" NOT NULL,
    "postal_code" "text" DEFAULT ''::"text" NOT NULL,
    "website_url" "text",
    "email" "text",
    "contact_email" "text" DEFAULT ''::"text" NOT NULL,
    "phone" "text",
    "location_visibility" "text",
    "latitude" double precision,
    "longitude" double precision,
    "tags" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "quote" "text",
    "activity_label" "text",
    "hours_label" "text",
    "activities" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "support_options" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "recommendations" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "submitter_id" "uuid",
    "submitter_relationship" "text" DEFAULT ''::"text" NOT NULL,
    "source_url" "text",
    "supporting_note" "text",
    "submitted_at" timestamp with time zone,
    "public_position_status" "public"."public_position_status",
    "public_position_text" "text",
    "religious_affiliation_status" "public"."religious_affiliation_status",
    "religious_affiliation_text" "text",
    "logo_object_path" "text",
    "logo_original_name" "text",
    "logo_mime_type" "text",
    "logo_byte_size" bigint,
    "is_umbrella" boolean DEFAULT false NOT NULL,
    "umbrella_space_id" "uuid",
    "umbrella_initiative_id" "uuid",
    "umbrella_relationship_label" "text",
    "umbrella_sort_order" integer DEFAULT 0 NOT NULL,
    "umbrella_aliases" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "umbrella_organization_id" "uuid",
    "search_vector" "tsvector",
    "search_name" "text",
    CONSTRAINT "spaces_latitude_check" CHECK ((("latitude" IS NULL) OR (("latitude" >= ('-90'::integer)::double precision) AND ("latitude" <= (90)::double precision)))),
    CONSTRAINT "spaces_location_visibility_check" CHECK ((("location_visibility" IS NULL) OR ("location_visibility" = ANY (ARRAY['exact'::"text", 'approximate'::"text", 'neighborhood_only'::"text"])))),
    CONSTRAINT "spaces_logo_byte_size_check" CHECK ((("logo_byte_size" IS NULL) OR ("logo_byte_size" > 0))),
    CONSTRAINT "spaces_longitude_check" CHECK ((("longitude" IS NULL) OR (("longitude" >= ('-180'::integer)::double precision) AND ("longitude" <= (180)::double precision)))),
    CONSTRAINT "spaces_not_own_umbrella" CHECK ((("umbrella_space_id" IS NULL) OR ("umbrella_space_id" <> "id"))),
    CONSTRAINT "spaces_one_umbrella_parent" CHECK ((((("umbrella_space_id" IS NULL))::integer + (("umbrella_initiative_id" IS NULL))::integer) >= 1)),
    CONSTRAINT "spaces_organization_legal_form_check" CHECK ((("organization_legal_form" IS NULL) OR ("organization_legal_form" = ANY (ARRAY['association'::"text", 'cooperative'::"text", 'informal'::"text"])))),
    CONSTRAINT "spaces_primary_category_check" CHECK ((("primary_category" IS NULL) OR ("primary_category" = ANY (ARRAY['food'::"text", 'culture'::"text", 'environment'::"text", 'housing'::"text", 'education'::"text", 'boardgames'::"text", 'mobility'::"text", 'leisure'::"text", 'health'::"text", 'sports'::"text", 'other'::"text"])))),
    CONSTRAINT "spaces_status_check" CHECK (("status" = ANY (ARRAY['pending_review'::"text", 'approved'::"text", 'rejected'::"text", 'archived'::"text"])))
);


ALTER TABLE "public"."spaces" OWNER TO "postgres";


COMMENT ON TABLE "public"."spaces" IS 'Independent records for local places, hubs, groups, or units discovered primarily as a place or participation point.';



CREATE TABLE IF NOT EXISTS "public"."umbrella_organizations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "slug" "text",
    "name" "text" NOT NULL,
    "acronym" "text",
    "status" "text" DEFAULT 'approved'::"text" NOT NULL,
    "primary_category" "text",
    "categories" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "neighborhood" "text" DEFAULT ''::"text" NOT NULL,
    "city" "text" DEFAULT 'Lisbon'::"text" NOT NULL,
    "short_description" "text" DEFAULT ''::"text" NOT NULL,
    "description" "text" DEFAULT ''::"text" NOT NULL,
    "organization_legal_form" "text",
    "address" "text" DEFAULT ''::"text" NOT NULL,
    "postal_code" "text" DEFAULT ''::"text" NOT NULL,
    "website_url" "text",
    "email" "text",
    "contact_email" "text" DEFAULT ''::"text" NOT NULL,
    "phone" "text",
    "location_visibility" "text",
    "latitude" double precision,
    "longitude" double precision,
    "tags" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "quote" "text",
    "activity_label" "text",
    "hours_label" "text",
    "activities" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "support_options" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "recommendations" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "source_url" "text",
    "supporting_note" "text",
    "public_position_status" "public"."public_position_status",
    "public_position_text" "text",
    "religious_affiliation_status" "public"."religious_affiliation_status",
    "religious_affiliation_text" "text",
    "logo_object_path" "text",
    "logo_original_name" "text",
    "logo_mime_type" "text",
    "logo_byte_size" bigint,
    "umbrella_aliases" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "search_vector" "tsvector",
    "search_name" "text",
    CONSTRAINT "umbrella_organizations_latitude_check" CHECK ((("latitude" IS NULL) OR (("latitude" >= ('-90'::integer)::double precision) AND ("latitude" <= (90)::double precision)))),
    CONSTRAINT "umbrella_organizations_location_visibility_check" CHECK ((("location_visibility" IS NULL) OR ("location_visibility" = ANY (ARRAY['exact'::"text", 'approximate'::"text", 'neighborhood_only'::"text"])))),
    CONSTRAINT "umbrella_organizations_logo_byte_size_check" CHECK ((("logo_byte_size" IS NULL) OR ("logo_byte_size" > 0))),
    CONSTRAINT "umbrella_organizations_longitude_check" CHECK ((("longitude" IS NULL) OR (("longitude" >= ('-180'::integer)::double precision) AND ("longitude" <= (180)::double precision)))),
    CONSTRAINT "umbrella_organizations_organization_legal_form_check" CHECK ((("organization_legal_form" IS NULL) OR ("organization_legal_form" = ANY (ARRAY['association'::"text", 'cooperative'::"text", 'informal'::"text"])))),
    CONSTRAINT "umbrella_organizations_primary_category_check" CHECK ((("primary_category" IS NULL) OR ("primary_category" = ANY (ARRAY['food'::"text", 'culture'::"text", 'environment'::"text", 'housing'::"text", 'education'::"text", 'boardgames'::"text", 'mobility'::"text", 'leisure'::"text", 'health'::"text", 'sports'::"text", 'other'::"text"])))),
    CONSTRAINT "umbrella_organizations_status_check" CHECK (("status" = ANY (ARRAY['pending_review'::"text", 'approved'::"text", 'rejected'::"text", 'archived'::"text"])))
);


ALTER TABLE "public"."umbrella_organizations" OWNER TO "postgres";


COMMENT ON TABLE "public"."umbrella_organizations" IS 'Independent records for umbrella organizations that connect multiple local spaces without being initiatives.';



CREATE OR REPLACE VIEW "public"."directory_entries" WITH ("security_invoker"='true') AS
 SELECT 'space'::"text" AS "entry_type",
    "spaces"."id",
    "spaces"."slug",
    "spaces"."name",
    "spaces"."acronym",
    "spaces"."owner_user_id",
    "spaces"."status",
    "spaces"."primary_category",
    "spaces"."categories",
    "spaces"."neighborhood",
    "spaces"."city",
    "spaces"."short_description",
    "spaces"."description",
    "spaces"."entrance_criteria",
    "spaces"."organization_legal_form",
    "spaces"."address",
    "spaces"."postal_code",
    "spaces"."website_url",
    "spaces"."email",
    "spaces"."contact_email",
    "spaces"."phone",
    "spaces"."location_visibility",
    "spaces"."latitude",
    "spaces"."longitude",
    "spaces"."tags",
    "spaces"."quote",
    "spaces"."activity_label",
    "spaces"."hours_label",
    "spaces"."activities",
    "spaces"."support_options",
    "spaces"."recommendations",
    "spaces"."submitter_id",
    "spaces"."submitter_relationship",
    "spaces"."source_url",
    "spaces"."supporting_note",
    "spaces"."submitted_at",
    "spaces"."public_position_status",
    "spaces"."public_position_text",
    "spaces"."religious_affiliation_status",
    "spaces"."religious_affiliation_text",
    "spaces"."logo_object_path",
    "spaces"."logo_original_name",
    "spaces"."logo_mime_type",
    "spaces"."logo_byte_size",
    false AS "is_umbrella",
    "spaces"."umbrella_organization_id",
    "spaces"."umbrella_relationship_label",
    "spaces"."umbrella_sort_order",
    "spaces"."umbrella_aliases",
    "spaces"."created_at",
    "spaces"."updated_at"
   FROM "public"."spaces"
UNION ALL
 SELECT 'initiative'::"text" AS "entry_type",
    "initiatives"."id",
    "initiatives"."slug",
    "initiatives"."name",
    "initiatives"."acronym",
    "initiatives"."owner_user_id",
    "initiatives"."status",
    "initiatives"."primary_category",
    "initiatives"."categories",
    "initiatives"."neighborhood",
    "initiatives"."city",
    "initiatives"."short_description",
    "initiatives"."description",
    "initiatives"."entrance_criteria",
    "initiatives"."organization_legal_form",
    "initiatives"."address",
    "initiatives"."postal_code",
    "initiatives"."website_url",
    "initiatives"."email",
    "initiatives"."contact_email",
    "initiatives"."phone",
    "initiatives"."location_visibility",
    "initiatives"."latitude",
    "initiatives"."longitude",
    "initiatives"."tags",
    "initiatives"."quote",
    "initiatives"."activity_label",
    "initiatives"."hours_label",
    "initiatives"."activities",
    "initiatives"."support_options",
    "initiatives"."recommendations",
    "initiatives"."submitter_id",
    "initiatives"."submitter_relationship",
    "initiatives"."source_url",
    "initiatives"."supporting_note",
    "initiatives"."submitted_at",
    "initiatives"."public_position_status",
    "initiatives"."public_position_text",
    "initiatives"."religious_affiliation_status",
    "initiatives"."religious_affiliation_text",
    "initiatives"."logo_object_path",
    "initiatives"."logo_original_name",
    "initiatives"."logo_mime_type",
    "initiatives"."logo_byte_size",
    false AS "is_umbrella",
    "initiatives"."umbrella_organization_id",
    "initiatives"."umbrella_relationship_label",
    "initiatives"."umbrella_sort_order",
    "initiatives"."umbrella_aliases",
    "initiatives"."created_at",
    "initiatives"."updated_at"
   FROM "public"."initiatives"
UNION ALL
 SELECT 'umbrella_organization'::"text" AS "entry_type",
    "umbrella_organizations"."id",
    "umbrella_organizations"."slug",
    "umbrella_organizations"."name",
    "umbrella_organizations"."acronym",
    NULL::"uuid" AS "owner_user_id",
    "umbrella_organizations"."status",
    "umbrella_organizations"."primary_category",
    "umbrella_organizations"."categories",
    "umbrella_organizations"."neighborhood",
    "umbrella_organizations"."city",
    "umbrella_organizations"."short_description",
    "umbrella_organizations"."description",
    NULL::"text" AS "entrance_criteria",
    "umbrella_organizations"."organization_legal_form",
    "umbrella_organizations"."address",
    "umbrella_organizations"."postal_code",
    "umbrella_organizations"."website_url",
    "umbrella_organizations"."email",
    "umbrella_organizations"."contact_email",
    "umbrella_organizations"."phone",
    "umbrella_organizations"."location_visibility",
    "umbrella_organizations"."latitude",
    "umbrella_organizations"."longitude",
    "umbrella_organizations"."tags",
    "umbrella_organizations"."quote",
    "umbrella_organizations"."activity_label",
    "umbrella_organizations"."hours_label",
    "umbrella_organizations"."activities",
    "umbrella_organizations"."support_options",
    "umbrella_organizations"."recommendations",
    NULL::"uuid" AS "submitter_id",
    ''::"text" AS "submitter_relationship",
    "umbrella_organizations"."source_url",
    "umbrella_organizations"."supporting_note",
    NULL::timestamp with time zone AS "submitted_at",
    "umbrella_organizations"."public_position_status",
    "umbrella_organizations"."public_position_text",
    "umbrella_organizations"."religious_affiliation_status",
    "umbrella_organizations"."religious_affiliation_text",
    "umbrella_organizations"."logo_object_path",
    "umbrella_organizations"."logo_original_name",
    "umbrella_organizations"."logo_mime_type",
    "umbrella_organizations"."logo_byte_size",
    true AS "is_umbrella",
    NULL::"uuid" AS "umbrella_organization_id",
    NULL::"text" AS "umbrella_relationship_label",
    0 AS "umbrella_sort_order",
    "umbrella_organizations"."umbrella_aliases",
    "umbrella_organizations"."created_at",
    "umbrella_organizations"."updated_at"
   FROM "public"."umbrella_organizations";


ALTER VIEW "public"."directory_entries" OWNER TO "postgres";


COMMENT ON VIEW "public"."directory_entries" IS 'Read-only union of spaces, initiatives, and umbrella organizations for discovery and profile queries.';



CREATE OR REPLACE FUNCTION "private"."approve_directory_entry"("entry_id" "uuid") RETURNS "public"."directory_entries"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  result public.directory_entries;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  update public.spaces
  set status = 'approved', updated_at = now()
  where id = entry_id and status = 'pending_review';

  if found then
    select * into result from public.directory_entries where id = entry_id;
    return result;
  end if;

  update public.initiatives
  set status = 'approved', updated_at = now()
  where id = entry_id and status = 'pending_review';

  if not found then
    raise exception 'Entry not found or not pending review';
  end if;

  select * into result from public.directory_entries where id = entry_id;
  return result;
end;
$$;


ALTER FUNCTION "private"."approve_directory_entry"("entry_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."audit_admin_user_role_change"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  actor_id uuid := (select auth.uid());
begin
  if tg_op <> 'UPDATE' or new.role = old.role then
    return new;
  end if;

  if actor_id is null then
    return new;
  end if;

  if old.role = 'admin'::public.app_role or new.role = 'admin'::public.app_role then
    raise exception 'Admin role changes are not allowed';
  end if;

  if not (select private.has_role('admin'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  insert into public.role_change_audit (
    target_user_id,
    previous_role,
    new_role,
    changed_by_user_id
  )
  values (
    new.user_id,
    old.role,
    new.role,
    actor_id
  );

  return new;
end;
$$;


ALTER FUNCTION "private"."audit_admin_user_role_change"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."bump_directory_version"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  update public.directory_meta
  set version = version + 1, updated_at = pg_catalog.now()
  where id;

  return null;
end;
$$;


ALTER FUNCTION "private"."bump_directory_version"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."can_update_directory_entry_logo"("entry_id" "uuid") RETURNS boolean
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select exists (
    select 1
    from public.directory_entries
    where id = entry_id
      and (
        (
          status = 'pending_review'
          and submitter_id = (select auth.uid())
        )
        or (
          status in ('pending_review', 'approved')
          and (select private.has_role('curator'::public.app_role))
        )
      )
  );
$$;


ALTER FUNCTION "private"."can_update_directory_entry_logo"("entry_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."consume_anonymous_form_rate_limit"("requested_form_key" "text", "request_fingerprint" "text") RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $_$
declare
  current_attempts integer;
  current_window timestamptz := date_trunc('hour', now());
  allowed_attempts integer;
begin
  allowed_attempts := case requested_form_key
    when 'data_rights' then 3
    when 'legal_notice' then 5
    else null
  end;

  if allowed_attempts is null
    or request_fingerprint !~ '^[a-f0-9]{64}$'
  then
    return false;
  end if;

  insert into private.anonymous_form_rate_limits (
    form_key,
    fingerprint,
    window_started_at,
    attempts
  )
  values (requested_form_key, request_fingerprint, current_window, 1)
  on conflict (form_key, fingerprint, window_started_at)
  do update set attempts = private.anonymous_form_rate_limits.attempts + 1
  returning attempts into current_attempts;

  return current_attempts <= allowed_attempts;
end;
$_$;


ALTER FUNCTION "private"."consume_anonymous_form_rate_limit"("requested_form_key" "text", "request_fingerprint" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."directory_entry_exists_for_photo"("entry_id" "uuid", "entry_submitter_id" "uuid") RETURNS boolean
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select exists (
    select 1
    from public.directory_entries
    where id = entry_id
      and submitter_id = entry_submitter_id
      and status = 'pending_review'
  );
$$;


ALTER FUNCTION "private"."directory_entry_exists_for_photo"("entry_id" "uuid", "entry_submitter_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."enforce_initiative_photo_limit"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
begin
  if (
    select count(*) from public.initiatives_photos
    where initiative_id = new.initiative_id
  ) >= 3 then
    raise exception 'A submission can have at most three photos';
  end if;

  if not (select private.can_update_directory_entry_logo(new.initiative_id)) then
    raise exception 'Photos can only be added to an editable directory entry';
  end if;

  return new;
end;
$$;


ALTER FUNCTION "private"."enforce_initiative_photo_limit"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."enforce_org_photo_limit"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
begin
  if (
    select count(*) from public.organization_photos
    where organization_id = new.organization_id
  ) >= 3 then
    raise exception 'A submission can have at most three photos';
  end if;

  if not (
    exists (
      select 1 from public.organizations
      where id = new.organization_id
        and submitter_id = new.submitter_id
        and status = 'pending_review'
    )
    or (select private.has_role('curator'::public.app_role))
  ) then
    raise exception 'Photos can only be added to an owned pending review submission or by a curator';
  end if;

  return new;
end;
$$;


ALTER FUNCTION "private"."enforce_org_photo_limit"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."enforce_retention"("run_at" timestamp with time zone DEFAULT "now"()) RETURNS "jsonb"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
declare
  deleted_counts jsonb := '{}'::jsonb;
  deleted_rows integer;
  run_started_at timestamptz := clock_timestamp();
begin
  delete from private.anonymous_form_rate_limits
  where window_started_at < run_at - interval '2 hours';
  get diagnostics deleted_rows = row_count;
  deleted_counts := deleted_counts || jsonb_build_object('rate_limit_windows', deleted_rows);

  delete from public.team_join_requests
  where status = 'closed'
    and updated_at < run_at - interval '6 months';
  get diagnostics deleted_rows = row_count;
  deleted_counts := deleted_counts || jsonb_build_object('closed_team_requests', deleted_rows);

  delete from public.spaces_claims
  where status in ('rejected', 'withdrawn')
    and coalesce(reviewed_at, updated_at) < run_at - interval '12 months';
  get diagnostics deleted_rows = row_count;
  deleted_counts := deleted_counts || jsonb_build_object('closed_space_claims', deleted_rows);

  delete from public.initiatives_claims
  where status in ('rejected', 'withdrawn')
    and coalesce(reviewed_at, updated_at) < run_at - interval '12 months';
  get diagnostics deleted_rows = row_count;
  deleted_counts := deleted_counts || jsonb_build_object('closed_initiative_claims', deleted_rows);

  delete from public.data_rights_requests
  where legal_hold is false
    and decided_at is not null
    and decided_at < run_at - interval '3 years';
  get diagnostics deleted_rows = row_count;
  deleted_counts := deleted_counts || jsonb_build_object('data_rights_cases', deleted_rows);

  delete from public.legal_notices
  where legal_hold is false
    and decided_at is not null
    and decided_at < run_at - interval '3 years';
  get diagnostics deleted_rows = row_count;
  deleted_counts := deleted_counts || jsonb_build_object('legal_notices', deleted_rows);

  insert into private.retention_runs (started_at, deleted_counts)
  values (run_started_at, deleted_counts);

  return deleted_counts;
end;
$$;


ALTER FUNCTION "private"."enforce_retention"("run_at" timestamp with time zone) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."enforce_space_photo_limit"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
begin
  if (
    select count(*) from public.spaces_photos
    where space_id = new.space_id
  ) >= 3 then
    raise exception 'A submission can have at most three photos';
  end if;

  if not (select private.can_update_directory_entry_logo(new.space_id)) then
    raise exception 'Photos can only be added to an editable directory entry';
  end if;

  return new;
end;
$$;


ALTER FUNCTION "private"."enforce_space_photo_limit"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."enforce_submission_photo_limit"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
begin
  if (select count(*) from public.submission_photos where submission_id = new.submission_id) >= 3 then raise exception 'A submission can have at most three photos'; end if;
  if not exists (select 1 from public.submissions where id = new.submission_id and submitter_id = new.submitter_id and status = 'draft'::public.submission_status) then raise exception 'Photos can only be added to an owned draft'; end if;
  return new;
end; $$;


ALTER FUNCTION "private"."enforce_submission_photo_limit"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."handle_new_user"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  insert into public.profiles (
    id,
    display_name,
    avatar_url,
    locale
  )
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      split_part(coalesce(new.email, ''), '@', 1)
    ),
    coalesce(
      new.raw_user_meta_data ->> 'avatar_url',
      new.raw_user_meta_data ->> 'picture'
    ),
    case
      when new.raw_user_meta_data ->> 'locale' in ('en', 'pt')
        then new.raw_user_meta_data ->> 'locale'
      else 'en'
    end
  );

  insert into public.user_roles (user_id, role)
  values (
    new.id,
    case
      when lower(coalesce(new.email, '')) = lower(
        coalesce(nullif(current_setting('kintrae.bootstrap_admin_email', true), ''), '')
      )
        then 'admin'::public.app_role
      else 'member'::public.app_role
    end
  );

  return new;
end;
$$;


ALTER FUNCTION "private"."handle_new_user"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."has_role"("required_role" "public"."app_role") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select coalesce(
    (
      select private.role_rank(user_roles.role)
        >= private.role_rank(required_role)
      from public.user_roles
      where user_roles.user_id = (select auth.uid())
    ),
    false
  );
$$;


ALTER FUNCTION "private"."has_role"("required_role" "public"."app_role") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."immutable_unaccent"("value" "text") RETURNS "text"
    LANGUAGE "sql" IMMUTABLE STRICT PARALLEL SAFE
    SET "search_path" TO ''
    AS $$
  select extensions.unaccent('extensions.unaccent'::regdictionary, value)
$$;


ALTER FUNCTION "private"."immutable_unaccent"("value" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."is_public_directory_media"("object_name" "text") RETURNS boolean
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select
    exists (
      select 1
      from public.spaces
      where spaces.status = 'approved'
        and spaces.logo_object_path = object_name
    )
    or exists (
      select 1
      from public.initiatives
      where initiatives.status = 'approved'
        and initiatives.logo_object_path = object_name
    )
    or exists (
      select 1
      from public.umbrella_organizations
      where umbrella_organizations.status = 'approved'
        and umbrella_organizations.logo_object_path = object_name
    )
    or exists (
      select 1
      from public.spaces_photos
      join public.spaces on spaces.id = spaces_photos.space_id
      where spaces.status = 'approved'
        and spaces_photos.object_path = object_name
    )
    or exists (
      select 1
      from public.initiatives_photos
      join public.initiatives on initiatives.id = initiatives_photos.initiative_id
      where initiatives.status = 'approved'
        and initiatives_photos.object_path = object_name
    );
$$;


ALTER FUNCTION "private"."is_public_directory_media"("object_name" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."project_public_coordinate"("coordinate" double precision, "seed" "text") RETURNS double precision
    LANGUAGE "sql" IMMUTABLE STRICT
    SET "search_path" TO ''
    AS $$
  select round(
    (
      coordinate + (
        (
          (
            ('x' || pg_catalog.substr(pg_catalog.md5(seed), 1, 8))::bit(32)::bigint
          )::double precision / 4294967295.0
        ) * 2.0 - 1.0
      ) * 0.0025
    )::numeric,
    6
  )::double precision;
$$;


ALTER FUNCTION "private"."project_public_coordinate"("coordinate" double precision, "seed" "text") OWNER TO "postgres";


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
      or new.public_position_status is distinct from old.public_position_status
      or new.public_position_text is distinct from old.public_position_text
      or new.religious_affiliation_status is distinct from old.religious_affiliation_status
      or new.religious_affiliation_text is distinct from old.religious_affiliation_text
      or new.submitter_id is distinct from old.submitter_id
    )
  then
    raise exception 'Organization owners cannot update protected fields';
  end if;

  return new;
end;
$$;


ALTER FUNCTION "private"."protect_owner_managed_fields"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."protect_religious_affiliation_fields"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
begin
  if (select private.has_role('curator'::public.app_role)) then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if
      new.religious_affiliation_status is not null
      or new.religious_affiliation_text is not null
    then
      raise exception 'Only curators can set religious affiliation disclosure fields';
    end if;

    return new;
  end if;

  if
    new.religious_affiliation_status is distinct from old.religious_affiliation_status
    or new.religious_affiliation_text is distinct from old.religious_affiliation_text
  then
    raise exception 'Only curators can update religious affiliation disclosure fields';
  end if;

  return new;
end;
$$;


ALTER FUNCTION "private"."protect_religious_affiliation_fields"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."protect_umbrella_managed_fields"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
begin
  if (select private.has_role('curator'::public.app_role)) then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if
      new.umbrella_organization_id is not null
      or new.umbrella_relationship_label is not null
      or new.umbrella_sort_order is distinct from 0
      or new.umbrella_aliases is distinct from '{}'::text[]
    then
      raise exception 'Only curators can set umbrella fields';
    end if;

    return new;
  end if;

  if
    new.umbrella_organization_id is distinct from old.umbrella_organization_id
    or new.umbrella_relationship_label is distinct from old.umbrella_relationship_label
    or new.umbrella_sort_order is distinct from old.umbrella_sort_order
    or new.umbrella_aliases is distinct from old.umbrella_aliases
  then
    raise exception 'Only curators can update umbrella fields';
  end if;

  return new;
end;
$$;


ALTER FUNCTION "private"."protect_umbrella_managed_fields"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."record_data_rights_request_received"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  insert into public.data_rights_request_events (
    request_id,
    actor_id,
    event_type,
    from_status,
    to_status,
    note
  )
  values (
    new.id,
    null,
    'received',
    null,
    new.status,
    'Request received through the public intake form.'
  );

  return new;
end;
$$;


ALTER FUNCTION "private"."record_data_rights_request_received"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."record_data_rights_request_update"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  recorded_event_type text;
begin
  recorded_event_type := case
    when new.status in ('fulfilled', 'partially_fulfilled', 'refused', 'withdrawn')
      and new.status is distinct from old.status
      then 'decision'
    when old.identity_verified_at is null and new.identity_verified_at is not null
      then 'identity_check'
    else 'status_change'
  end;

  insert into public.data_rights_request_events (
    request_id,
    actor_id,
    event_type,
    from_status,
    to_status,
    note
  )
  values (
    new.id,
    (select auth.uid()),
    recorded_event_type,
    old.status,
    new.status,
    new.response_summary
  );

  return new;
end;
$$;


ALTER FUNCTION "private"."record_data_rights_request_update"() OWNER TO "postgres";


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


ALTER FUNCTION "private"."refresh_community_idea_counts"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."reject_directory_entry"("entry_id" "uuid") RETURNS "public"."directory_entries"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  result public.directory_entries;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  update public.spaces
  set status = 'rejected', updated_at = now()
  where id = entry_id and status = 'pending_review';

  if found then
    select * into result from public.directory_entries where id = entry_id;
    return result;
  end if;

  update public.initiatives
  set status = 'rejected', updated_at = now()
  where id = entry_id and status = 'pending_review';

  if not found then
    raise exception 'Entry not found or not pending review';
  end if;

  select * into result from public.directory_entries where id = entry_id;
  return result;
end;
$$;


ALTER FUNCTION "private"."reject_directory_entry"("entry_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."role_rank"("role_to_rank" "public"."app_role") RETURNS integer
    LANGUAGE "sql" IMMUTABLE
    SET "search_path" TO ''
    AS $$
  select case role_to_rank
    when 'member' then 1
    when 'curator' then 2
    when 'admin' then 3
  end;
$$;


ALTER FUNCTION "private"."role_rank"("role_to_rank" "public"."app_role") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."set_directory_search_fields"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
declare
  aliases text := pg_catalog.array_to_string(coalesce(new.umbrella_aliases, '{}'::text[]), ' ');
  is_umbrella_table boolean := tg_table_name = 'umbrella_organizations';
begin
  new.search_name := private.immutable_unaccent(
    pg_catalog.lower(pg_catalog.concat_ws(' ', new.name, new.acronym))
  );

  new.search_vector :=
    pg_catalog.setweight(
      pg_catalog.to_tsvector(
        'pg_catalog.simple'::regconfig,
        private.immutable_unaccent(pg_catalog.lower(pg_catalog.concat_ws(
          ' ',
          new.name,
          new.acronym,
          case when is_umbrella_table then aliases end
        )))
      ),
      'A'
    )
    || pg_catalog.setweight(
      pg_catalog.to_tsvector(
        'pg_catalog.simple'::regconfig,
        private.immutable_unaccent(pg_catalog.lower(pg_catalog.concat_ws(
          ' ',
          pg_catalog.array_to_string(coalesce(new.categories, '{}'::text[]), ' '),
          new.neighborhood,
          new.city,
          case when not is_umbrella_table then aliases end
        )))
      ),
      'B'
    )
    || pg_catalog.setweight(
      pg_catalog.to_tsvector(
        'pg_catalog.simple'::regconfig,
        private.immutable_unaccent(pg_catalog.lower(coalesce(new.description, '')))
      ),
      'C'
    );

  return new;
end;
$$;


ALTER FUNCTION "private"."set_directory_search_fields"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "private"."set_updated_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
begin
  new.updated_at = now();
  return new;
end;
$$;


ALTER FUNCTION "private"."set_updated_at"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."admin_list_role_change_audit"("result_limit" integer DEFAULT 20) RETURNS TABLE("id" "uuid", "target_user_id" "uuid", "target_display_name" "text", "target_email" "text", "previous_role" "public"."app_role", "new_role" "public"."app_role", "changed_by_user_id" "uuid", "changed_by_display_name" "text", "changed_by_email" "text", "created_at" timestamp with time zone)
    LANGUAGE "sql"
    SET "search_path" TO ''
    AS $$
  select * from private.admin_list_role_change_audit(result_limit);
$$;


ALTER FUNCTION "public"."admin_list_role_change_audit"("result_limit" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."admin_list_team_join_requests"("result_limit" integer DEFAULT 100) RETURNS TABLE("id" "uuid", "user_id" "uuid", "display_name" "text", "email" "text", "interests" "text"[], "message" "text", "status" "text", "created_at" timestamp with time zone, "updated_at" timestamp with time zone)
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select * from private.admin_list_team_join_requests(result_limit);
$$;


ALTER FUNCTION "public"."admin_list_team_join_requests"("result_limit" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."admin_list_users"("search_query" "text" DEFAULT NULL::"text", "role_filter" "public"."app_role" DEFAULT NULL::"public"."app_role", "result_limit" integer DEFAULT 50) RETURNS TABLE("user_id" "uuid", "display_name" "text", "email" "text", "role" "public"."app_role", "created_at" timestamp with time zone, "last_role_changed_at" timestamp with time zone)
    LANGUAGE "sql"
    SET "search_path" TO ''
    AS $$
  select * from private.admin_list_users(search_query, role_filter, result_limit);
$$;


ALTER FUNCTION "public"."admin_list_users"("search_query" "text", "role_filter" "public"."app_role", "result_limit" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."admin_set_user_role"("target_user_id" "uuid", "next_role" "text") RETURNS TABLE("user_id" "uuid", "role" "public"."app_role", "changed_at" timestamp with time zone)
    LANGUAGE "sql"
    SET "search_path" TO ''
    AS $$
  select * from private.admin_set_user_role(target_user_id, next_role);
$$;


ALTER FUNCTION "public"."admin_set_user_role"("target_user_id" "uuid", "next_role" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."approve_organization"("org_id" "uuid") RETURNS "public"."directory_entries"
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select * from private.approve_directory_entry(org_id);
$$;


ALTER FUNCTION "public"."approve_organization"("org_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."clear_organization_logo"("org_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if not (select private.can_update_directory_entry_logo(org_id)) then
    raise exception 'Not allowed to update entry logo.';
  end if;

  update public.spaces
  set
    logo_object_path = null,
    logo_original_name = null,
    logo_mime_type = null,
    logo_byte_size = null
  where id = org_id;

  if not found then
    update public.initiatives
    set
      logo_object_path = null,
      logo_original_name = null,
      logo_mime_type = null,
      logo_byte_size = null
    where id = org_id;
  end if;

  if not found then
    update public.umbrella_organizations
    set
      logo_object_path = null,
      logo_original_name = null,
      logo_mime_type = null,
      logo_byte_size = null
    where id = org_id;
  end if;
end;
$$;


ALTER FUNCTION "public"."clear_organization_logo"("org_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."consume_anonymous_form_rate_limit"("requested_form_key" "text", "request_fingerprint" "text") RETURNS boolean
    LANGUAGE "sql"
    SET "search_path" TO ''
    AS $$
  select private.consume_anonymous_form_rate_limit(requested_form_key, request_fingerprint);
$$;


ALTER FUNCTION "public"."consume_anonymous_form_rate_limit"("requested_form_key" "text", "request_fingerprint" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."list_pending_organization_claims_for_review"() RETURNS TABLE("id" "uuid", "organization_id" "uuid", "organization_name" "text", "organization_slug" "text", "organization_email" "text", "relationship" "text", "role_title" "text", "status" "public"."organization_claim_status", "verification_note" "text", "review_note" "text", "claimant_user_id" "uuid", "claimant_name" "text", "claimant_email" "text", "created_at" timestamp with time zone)
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if not (
    (select private.has_role('curator'::public.app_role))
    or (select private.has_role('admin'::public.app_role))
  ) then
    raise exception 'Insufficient permissions';
  end if;

  return query
  select
    claims.id,
    claims.organization_id,
    claims.organization_name,
    claims.organization_slug,
    claims.organization_email,
    claims.relationship,
    claims.role_title,
    claims.status,
    claims.verification_note,
    claims.review_note,
    claims.claimant_user_id,
    coalesce(nullif(btrim(profiles.display_name), ''), nullif(btrim((users.raw_user_meta_data ->> 'full_name')), ''), nullif(btrim((users.raw_user_meta_data ->> 'name')), ''), nullif(btrim(users.email::text), '')) as claimant_name,
    nullif(btrim(users.email::text), '') as claimant_email,
    claims.created_at
  from (
    select
      sc.id,
      sc.space_id as organization_id,
      spaces.name as organization_name,
      spaces.slug as organization_slug,
      sc.organization_email,
      sc.relationship,
      sc.role_title,
      sc.status,
      sc.verification_note,
      sc.review_note,
      sc.claimant_user_id,
      sc.created_at
    from public.spaces_claims as sc
    join public.spaces
      on spaces.id = sc.space_id
    where sc.status in ('pending', 'needs_information')

    union all

    select
      ic.id,
      ic.initiative_id as organization_id,
      initiatives.name as organization_name,
      initiatives.slug as organization_slug,
      ic.organization_email,
      ic.relationship,
      ic.role_title,
      ic.status,
      ic.verification_note,
      ic.review_note,
      ic.claimant_user_id,
      ic.created_at
    from public.initiatives_claims as ic
    join public.initiatives
      on initiatives.id = ic.initiative_id
    where ic.status in ('pending', 'needs_information')
  ) as claims
  left join auth.users as users
    on users.id = claims.claimant_user_id
  left join public.profiles as profiles
    on profiles.id = claims.claimant_user_id
  order by claims.created_at asc;
end;
$$;


ALTER FUNCTION "public"."list_pending_organization_claims_for_review"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."reject_organization"("org_id" "uuid") RETURNS "public"."directory_entries"
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select * from private.reject_directory_entry(org_id);
$$;


ALTER FUNCTION "public"."reject_organization"("org_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."relinquish_organization_ownership"("org_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  current_owner uuid;
begin
  current_owner := (select auth.uid());

  if current_owner is null then
    raise exception 'Authentication required';
  end if;

  update public.spaces
  set owner_user_id = null
  where id = org_id
    and owner_user_id = current_owner;

  if not found then
    update public.initiatives
    set owner_user_id = null
    where id = org_id
      and owner_user_id = current_owner;
  end if;

  if not found then
    raise exception 'Entry not found or not owned by current user';
  end if;

  return;
end;
$$;


ALTER FUNCTION "public"."relinquish_organization_ownership"("org_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."review_organization_claim"("claim_id" "uuid", "decision" "text", "reviewer_note" "text" DEFAULT NULL::"text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  reviewed_space_claim public.spaces_claims;
  reviewed_initiative_claim public.initiatives_claims;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  if decision not in ('approved', 'rejected', 'needs_information') then
    raise exception 'Invalid claim decision';
  end if;

  select *
  into reviewed_space_claim
  from public.spaces_claims
  where id = claim_id
    and status in ('pending', 'needs_information')
  for update;

  if reviewed_space_claim.id is not null then
    if decision = 'approved' then
      update public.spaces
      set owner_user_id = reviewed_space_claim.claimant_user_id
      where id = reviewed_space_claim.space_id
        and owner_user_id is null;
    end if;

    update public.spaces_claims
    set
      status = decision::public.organization_claim_status,
      reviewed_by_user_id = (select auth.uid()),
      reviewed_at = now(),
      review_note = reviewer_note
    where id = reviewed_space_claim.id
    returning * into reviewed_space_claim;

    return jsonb_build_object(
      'entry_type', 'space',
      'id', reviewed_space_claim.id,
      'entry_id', reviewed_space_claim.space_id,
      'status', reviewed_space_claim.status
    );
  end if;

  select *
  into reviewed_initiative_claim
  from public.initiatives_claims
  where id = claim_id
    and status in ('pending', 'needs_information')
  for update;

  if reviewed_initiative_claim.id is null then
    raise exception 'Claim not found or already reviewed';
  end if;

  if decision = 'approved' then
    update public.initiatives
    set owner_user_id = reviewed_initiative_claim.claimant_user_id
    where id = reviewed_initiative_claim.initiative_id
      and owner_user_id is null;
  end if;

  update public.initiatives_claims
  set
    status = decision::public.organization_claim_status,
    reviewed_by_user_id = (select auth.uid()),
    reviewed_at = now(),
    review_note = reviewer_note
  where id = reviewed_initiative_claim.id
  returning * into reviewed_initiative_claim;

  return jsonb_build_object(
    'entry_type', 'initiative',
    'id', reviewed_initiative_claim.id,
    'entry_id', reviewed_initiative_claim.initiative_id,
    'status', reviewed_initiative_claim.status
  );
end;
$$;


ALTER FUNCTION "public"."review_organization_claim"("claim_id" "uuid", "decision" "text", "reviewer_note" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."search_directory"("tsq" "text", "raw" "text", "max_results" integer DEFAULT 2000) RETURNS TABLE("id" "uuid", "rank" real, "via_umbrella" boolean)
    LANGUAGE "sql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    SET "pg_trgm.word_similarity_threshold" TO '0.4'
    AS $$
  with params as (
    select
      case
        when coalesce(pg_catalog.btrim(search_directory.tsq), '') = '' then null
        else pg_catalog.to_tsquery('pg_catalog.simple'::regconfig, search_directory.tsq)
      end as q,
      pg_catalog.left(
        private.immutable_unaccent(pg_catalog.lower(pg_catalog.btrim(coalesce(search_directory.raw, '')))),
        100
      ) as r
  ),
  -- Full-text matches. Trigram name similarity below is only a fallback for
  -- typos: run alongside full-text matching it over-matches multi-word
  -- queries (e.g. "cne alvalade" matching every entry named "... Alvalade").
  text_matches as (
    select s.id, false as is_umbrella, s.search_vector, s.search_name
    from public.spaces s, params p
    where s.status = 'approved' and s.search_vector operator(pg_catalog.@@) p.q
    union all
    select i.id, false, i.search_vector, i.search_name
    from public.initiatives i, params p
    where i.status = 'approved' and i.search_vector operator(pg_catalog.@@) p.q
    union all
    select u.id, true, u.search_vector, u.search_name
    from public.umbrella_organizations u, params p
    where u.status = 'approved' and u.search_vector operator(pg_catalog.@@) p.q
  ),
  typo_matches as (
    select s.id, false as is_umbrella, s.search_vector, s.search_name
    from public.spaces s, params p
    where s.status = 'approved'
      and pg_catalog.length(p.r) >= 3
      and p.r operator(extensions.<%) s.search_name
      and not exists (select 1 from text_matches)
    union all
    select i.id, false, i.search_vector, i.search_name
    from public.initiatives i, params p
    where i.status = 'approved'
      and pg_catalog.length(p.r) >= 3
      and p.r operator(extensions.<%) i.search_name
      and not exists (select 1 from text_matches)
    union all
    select u.id, true, u.search_vector, u.search_name
    from public.umbrella_organizations u, params p
    where u.status = 'approved'
      and pg_catalog.length(p.r) >= 3
      and p.r operator(extensions.<%) u.search_name
      and not exists (select 1 from text_matches)
  ),
  direct as (
    select * from text_matches
    union all
    select * from typo_matches
  ),
  ranked as (
    select
      d.id,
      d.is_umbrella,
      (
        pg_catalog.ts_filter(d.search_vector, '{a}'::"char"[]) operator(pg_catalog.@@) p.q
        or (pg_catalog.length(p.r) >= 3 and p.r operator(extensions.<%) d.search_name)
      ) as matches_identity,
      (
        coalesce(pg_catalog.ts_rank_cd(d.search_vector, p.q), 0)
        + case
            when pg_catalog.length(p.r) >= 3
              then extensions.word_similarity(p.r, d.search_name)
            else 0
          end
      )::real as rank
    from direct d, params p
  ),
  members as (
    select m.id, (r.rank * 0.5)::real as rank
    from ranked r
    join (
      select s.id, s.umbrella_organization_id
      from public.spaces s
      where s.status = 'approved' and s.umbrella_organization_id is not null
      union all
      select i.id, i.umbrella_organization_id
      from public.initiatives i
      where i.status = 'approved' and i.umbrella_organization_id is not null
    ) m on m.umbrella_organization_id = r.id
    where r.is_umbrella and r.matches_identity
  ),
  combined as (
    select ranked.id, ranked.rank, false as via_umbrella from ranked
    union all
    select members.id, members.rank, true from members
  )
  select combined.id, pg_catalog.max(combined.rank) as rank, pg_catalog.bool_and(combined.via_umbrella)
  from combined
  group by combined.id
  order by 2 desc, combined.id
  limit least(greatest(coalesce(search_directory.max_results, 2000), 1), 2000);
$$;


ALTER FUNCTION "public"."search_directory"("tsq" "text", "raw" "text", "max_results" integer) OWNER TO "postgres";


COMMENT ON FUNCTION "public"."search_directory"("tsq" "text", "raw" "text", "max_results" integer) IS 'Ranked ids of approved directory entries matching a text query. Returns no row data beyond id, rank, and whether the match came through an umbrella.';



CREATE OR REPLACE FUNCTION "public"."set_organization_logo"("org_id" "uuid", "_logo_object_path" "text", "_logo_original_name" "text", "_logo_mime_type" "text", "_logo_byte_size" bigint) RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if not (select private.can_update_directory_entry_logo(org_id)) then
    raise exception 'Not allowed to update entry logo.';
  end if;

  update public.spaces
  set
    logo_object_path = _logo_object_path,
    logo_original_name = _logo_original_name,
    logo_mime_type = _logo_mime_type,
    logo_byte_size = _logo_byte_size
  where id = org_id;

  if not found then
    update public.initiatives
    set
      logo_object_path = _logo_object_path,
      logo_original_name = _logo_original_name,
      logo_mime_type = _logo_mime_type,
      logo_byte_size = _logo_byte_size
    where id = org_id;
  end if;

  if not found then
    update public.umbrella_organizations
    set
      logo_object_path = _logo_object_path,
      logo_original_name = _logo_original_name,
      logo_mime_type = _logo_mime_type,
      logo_byte_size = _logo_byte_size
    where id = org_id;
  end if;
end;
$$;


ALTER FUNCTION "public"."set_organization_logo"("org_id" "uuid", "_logo_object_path" "text", "_logo_original_name" "text", "_logo_mime_type" "text", "_logo_byte_size" bigint) OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "private"."anonymous_form_rate_limits" (
    "form_key" "text" NOT NULL,
    "fingerprint" "text" NOT NULL,
    "window_started_at" timestamp with time zone NOT NULL,
    "attempts" integer DEFAULT 1 NOT NULL,
    CONSTRAINT "anonymous_form_rate_limits_attempts_check" CHECK (("attempts" > 0))
);


ALTER TABLE "private"."anonymous_form_rate_limits" OWNER TO "postgres";


COMMENT ON TABLE "private"."anonymous_form_rate_limits" IS 'Short-lived abuse counters keyed by a server-side HMAC. Raw network addresses are never stored.';



CREATE TABLE IF NOT EXISTS "private"."retention_runs" (
    "id" bigint NOT NULL,
    "started_at" timestamp with time zone NOT NULL,
    "completed_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "deleted_counts" "jsonb" NOT NULL
);


ALTER TABLE "private"."retention_runs" OWNER TO "postgres";


COMMENT ON TABLE "private"."retention_runs" IS 'Audit evidence for scheduled deletion. Counts are retained without copying deleted personal data.';



ALTER TABLE "private"."retention_runs" ALTER COLUMN "id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME "private"."retention_runs_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."community_idea_members" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "idea_id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "display_name" "text" NOT NULL,
    "participation_type" "text" NOT NULL,
    "intro_note" "text",
    "visibility" "text" DEFAULT 'private'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "public_posting_age_confirmed_at" timestamp with time zone,
    CONSTRAINT "community_idea_members_participation_type_check" CHECK (("participation_type" = ANY (ARRAY['attend'::"text", 'organize'::"text", 'volunteer'::"text", 'offer_space'::"text", 'offer_skills'::"text"]))),
    CONSTRAINT "community_idea_members_public_posting_age_confirmed_check" CHECK (("public_posting_age_confirmed_at" IS NOT NULL)),
    CONSTRAINT "community_idea_members_visibility_check" CHECK (("visibility" = 'private'::"text"))
);


ALTER TABLE "public"."community_idea_members" OWNER TO "postgres";


COMMENT ON TABLE "public"."community_idea_members" IS 'Private idea participation records. Non-private audiences are disabled pending redesigned consent controls.';



COMMENT ON COLUMN "public"."community_idea_members"."public_posting_age_confirmed_at" IS 'Timestamp of the 18+ public-posting confirmation for visible community idea participation.';



CREATE TABLE IF NOT EXISTS "public"."community_idea_replies" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "idea_id" "uuid" NOT NULL,
    "author_id" "uuid" NOT NULL,
    "author_display_name" "text" NOT NULL,
    "body" "text" NOT NULL,
    "is_hidden" boolean DEFAULT false NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "public_posting_age_confirmed_at" timestamp with time zone,
    CONSTRAINT "community_idea_replies_body_check" CHECK ((("char_length"("body") >= 5) AND ("char_length"("body") <= 1200))),
    CONSTRAINT "community_idea_replies_public_posting_age_confirmed_check" CHECK (("public_posting_age_confirmed_at" IS NOT NULL))
);


ALTER TABLE "public"."community_idea_replies" OWNER TO "postgres";


COMMENT ON TABLE "public"."community_idea_replies" IS 'Member replies and availability notes for approved community ideas.';



COMMENT ON COLUMN "public"."community_idea_replies"."public_posting_age_confirmed_at" IS 'Timestamp of the 18+ public-posting confirmation for member replies.';



CREATE TABLE IF NOT EXISTS "public"."community_idea_reports" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "idea_id" "uuid" NOT NULL,
    "reporter_id" "uuid",
    "target_type" "text" NOT NULL,
    "target_id" "uuid",
    "reason" "text" NOT NULL,
    "status" "text" DEFAULT 'open'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "community_idea_reports_reason_check" CHECK ((("char_length"("reason") >= 5) AND ("char_length"("reason") <= 1000))),
    CONSTRAINT "community_idea_reports_status_check" CHECK (("status" = ANY (ARRAY['open'::"text", 'reviewed'::"text", 'closed'::"text"]))),
    CONSTRAINT "community_idea_reports_target_type_check" CHECK (("target_type" = ANY (ARRAY['idea'::"text", 'update'::"text", 'reply'::"text"])))
);


ALTER TABLE "public"."community_idea_reports" OWNER TO "postgres";


COMMENT ON TABLE "public"."community_idea_reports" IS 'User reports for idea content requiring curator attention.';



CREATE TABLE IF NOT EXISTS "public"."community_idea_updates" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "idea_id" "uuid" NOT NULL,
    "author_id" "uuid" NOT NULL,
    "author_display_name" "text" NOT NULL,
    "body" "text" NOT NULL,
    "is_hidden" boolean DEFAULT false NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "public_posting_age_confirmed_at" timestamp with time zone,
    CONSTRAINT "community_idea_updates_body_check" CHECK ((("char_length"("body") >= 5) AND ("char_length"("body") <= 1600))),
    CONSTRAINT "community_idea_updates_public_posting_age_confirmed_check" CHECK (("public_posting_age_confirmed_at" IS NOT NULL))
);


ALTER TABLE "public"."community_idea_updates" OWNER TO "postgres";


COMMENT ON TABLE "public"."community_idea_updates" IS 'Organizer updates for approved community ideas.';



COMMENT ON COLUMN "public"."community_idea_updates"."public_posting_age_confirmed_at" IS 'Timestamp of the 18+ public-posting confirmation for organizer updates.';



CREATE TABLE IF NOT EXISTS "public"."community_ideas" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "slug" "text" NOT NULL,
    "title" "text" NOT NULL,
    "summary" "text" NOT NULL,
    "description" "text" NOT NULL,
    "category" "text" NOT NULL,
    "city" "text" NOT NULL,
    "neighborhood" "text",
    "status" "text" DEFAULT 'open'::"text" NOT NULL,
    "participation_needs" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "created_by" "uuid" DEFAULT '00000000-0000-0000-0000-000000000101'::"uuid" NOT NULL,
    "creator_display_name" "text" DEFAULT 'Kintrae Community'::"text" NOT NULL,
    "organizer_visibility" "text" DEFAULT 'members'::"text" NOT NULL,
    "member_count" integer DEFAULT 0 NOT NULL,
    "update_count" integer DEFAULT 0 NOT NULL,
    "reviewed_at" timestamp with time zone,
    "reviewed_by" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "idea_type" "text" DEFAULT 'initiative'::"text" NOT NULL,
    "public_posting_age_confirmed_at" timestamp with time zone,
    CONSTRAINT "community_ideas_city_check" CHECK ((("char_length"("city") >= 1) AND ("char_length"("city") <= 120))),
    CONSTRAINT "community_ideas_description_check" CHECK ((("char_length"("description") >= 40) AND ("char_length"("description") <= 4000))),
    CONSTRAINT "community_ideas_idea_type_check" CHECK (("idea_type" = ANY (ARRAY['space'::"text", 'initiative'::"text"]))),
    CONSTRAINT "community_ideas_member_count_check" CHECK (("member_count" >= 0)),
    CONSTRAINT "community_ideas_organizer_visibility_check" CHECK (("organizer_visibility" = ANY (ARRAY['members'::"text", 'public'::"text"]))),
    CONSTRAINT "community_ideas_participation_needs_check" CHECK (("participation_needs" <@ ARRAY['attend'::"text", 'organize'::"text", 'volunteer'::"text", 'offer_space'::"text", 'offer_skills'::"text"])),
    CONSTRAINT "community_ideas_public_posting_age_confirmed_check" CHECK ((("status" <> ALL (ARRAY['open'::"text", 'paused'::"text", 'launched'::"text"])) OR ("public_posting_age_confirmed_at" IS NOT NULL))),
    CONSTRAINT "community_ideas_status_check" CHECK (("status" = ANY (ARRAY['draft'::"text", 'pending_review'::"text", 'open'::"text", 'paused'::"text", 'launched'::"text", 'closed'::"text", 'rejected'::"text"]))),
    CONSTRAINT "community_ideas_summary_check" CHECK ((("char_length"("summary") >= 20) AND ("char_length"("summary") <= 240))),
    CONSTRAINT "community_ideas_title_check" CHECK ((("char_length"("title") >= 1) AND ("char_length"("title") <= 120))),
    CONSTRAINT "community_ideas_update_count_check" CHECK (("update_count" >= 0))
);


ALTER TABLE "public"."community_ideas" OWNER TO "postgres";


COMMENT ON TABLE "public"."community_ideas" IS 'Moderated community ideas that members can start and others can join before they become formal directory entries.';



COMMENT ON COLUMN "public"."community_ideas"."public_posting_age_confirmed_at" IS 'Timestamp of the 18+ public-posting confirmation for public community idea publication.';



CREATE TABLE IF NOT EXISTS "public"."content_moderation_decisions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "content_type" "text" NOT NULL,
    "content_id" "uuid" NOT NULL,
    "affected_user_id" "uuid" NOT NULL,
    "outcome" "text" NOT NULL,
    "factual_basis" "text" NOT NULL,
    "policy_or_legal_ground" "text" NOT NULL,
    "restriction_scope" "text",
    "restriction_duration" "text",
    "automation_used" boolean DEFAULT false NOT NULL,
    "redress_information" "text",
    "outcome_summary" "text" NOT NULL,
    "reviewer_id" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "content_moderation_decisions_content_type_check" CHECK (("content_type" = 'community_idea'::"text")),
    CONSTRAINT "content_moderation_decisions_outcome_check" CHECK (("outcome" = ANY (ARRAY['approved'::"text", 'restricted'::"text"])))
);


ALTER TABLE "public"."content_moderation_decisions" OWNER TO "postgres";


COMMENT ON TABLE "public"."content_moderation_decisions" IS 'Append-only statements of reasons for restrictions and other moderation outcomes.';



CREATE TABLE IF NOT EXISTS "public"."data_rights_request_events" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "request_id" "uuid" NOT NULL,
    "actor_id" "uuid",
    "event_type" "text" NOT NULL,
    "from_status" "public"."data_rights_request_status",
    "to_status" "public"."data_rights_request_status",
    "note" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "data_rights_request_events_event_type_check" CHECK (("event_type" = ANY (ARRAY['received'::"text", 'identity_check'::"text", 'status_change'::"text", 'decision'::"text"])))
);


ALTER TABLE "public"."data_rights_request_events" OWNER TO "postgres";


COMMENT ON TABLE "public"."data_rights_request_events" IS 'Append-only curator audit trail for data-rights case handling.';



CREATE TABLE IF NOT EXISTS "public"."data_rights_requests" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "request_type" "public"."data_rights_request_type" NOT NULL,
    "status" "public"."data_rights_request_status" DEFAULT 'received'::"public"."data_rights_request_status" NOT NULL,
    "requester_name" "text",
    "requester_email" "text" NOT NULL,
    "requester_user_id" "uuid" DEFAULT "auth"."uid"(),
    "description" "text" NOT NULL,
    "due_at" timestamp with time zone DEFAULT ("now"() + '1 mon'::interval) NOT NULL,
    "identity_method" "text",
    "identity_verified_at" timestamp with time zone,
    "owner_id" "uuid",
    "decision_reason" "text",
    "response_summary" "text",
    "decided_at" timestamp with time zone,
    "legal_hold" boolean DEFAULT false NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "data_rights_requests_description_check" CHECK ((("length"("description") >= 10) AND ("length"("description") <= 8000))),
    CONSTRAINT "data_rights_requests_requester_email_check" CHECK ((("length"("requester_email") >= 3) AND ("length"("requester_email") <= 320)))
);


ALTER TABLE "public"."data_rights_requests" OWNER TO "postgres";


COMMENT ON TABLE "public"."data_rights_requests" IS 'GDPR data-rights cases with proportional identity checks, one-month tracking, decisions, and legal holds.';



CREATE TABLE IF NOT EXISTS "public"."directory_meta" (
    "id" boolean DEFAULT true NOT NULL,
    "version" bigint DEFAULT 1 NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "directory_meta_id_check" CHECK ("id")
);


ALTER TABLE "public"."directory_meta" OWNER TO "postgres";


COMMENT ON TABLE "public"."directory_meta" IS 'Single-row directory version. Bumped on any change to spaces, initiatives, or umbrella organizations; public discovery data URLs use it as a cache key.';



CREATE TABLE IF NOT EXISTS "public"."initiatives_claims" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "initiative_id" "uuid" NOT NULL,
    "claimant_user_id" "uuid" NOT NULL,
    "status" "public"."organization_claim_status" DEFAULT 'pending'::"public"."organization_claim_status" NOT NULL,
    "relationship" "text" NOT NULL,
    "role_title" "text",
    "organization_email" "text" NOT NULL,
    "verification_note" "text" NOT NULL,
    "review_note" "text",
    "reviewed_by_user_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "reviewed_at" timestamp with time zone
);


ALTER TABLE "public"."initiatives_claims" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."initiatives_member_affiliations" (
    "user_id" "uuid" NOT NULL,
    "initiative_id" "uuid" NOT NULL,
    "relationship" "text" NOT NULL,
    "visibility" "text" DEFAULT 'organization_page'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "initiatives_member_affiliations_relationship_check" CHECK (("relationship" = ANY (ARRAY['member'::"text", 'supporter'::"text", 'interested'::"text"]))),
    CONSTRAINT "initiatives_member_affiliations_visibility_check" CHECK (("visibility" = ANY (ARRAY['private'::"text", 'organization_page'::"text"])))
);


ALTER TABLE "public"."initiatives_member_affiliations" OWNER TO "postgres";


COMMENT ON TABLE "public"."initiatives_member_affiliations" IS 'Private user-declared relationships with initiatives. Non-private audiences are disabled pending versioned explicit consent.';



CREATE TABLE IF NOT EXISTS "public"."initiatives_photos" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "initiative_id" "uuid" NOT NULL,
    "submitter_id" "uuid" NOT NULL,
    "object_path" "text" NOT NULL,
    "original_name" "text" NOT NULL,
    "mime_type" "text" NOT NULL,
    "byte_size" bigint NOT NULL,
    "sort_order" smallint NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "initiatives_photos_byte_size_check" CHECK ((("byte_size" > 0) AND ("byte_size" <= 10485760))),
    CONSTRAINT "initiatives_photos_sort_order_check" CHECK ((("sort_order" >= 0) AND ("sort_order" <= 2)))
);


ALTER TABLE "public"."initiatives_photos" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."initiatives_saved" (
    "user_id" "uuid" NOT NULL,
    "initiative_id" "uuid" NOT NULL,
    "saved_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."initiatives_saved" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."legal_notice_events" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "notice_id" "uuid" NOT NULL,
    "actor_id" "uuid",
    "event_type" "text" NOT NULL,
    "from_status" "public"."legal_notice_status",
    "to_status" "public"."legal_notice_status" NOT NULL,
    "note" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "legal_notice_events_event_type_check" CHECK (("event_type" = ANY (ARRAY['received'::"text", 'assessment_started'::"text", 'decision_recorded'::"text"])))
);


ALTER TABLE "public"."legal_notice_events" OWNER TO "postgres";


COMMENT ON TABLE "public"."legal_notice_events" IS 'Append-only curator audit trail for legal notice assessment and decisions.';



CREATE TABLE IF NOT EXISTS "public"."legal_notices" (
    "id" "uuid" NOT NULL,
    "kind" "public"."legal_notice_kind" NOT NULL,
    "content_url" "text" NOT NULL,
    "explanation" "text" NOT NULL,
    "alleged_legal_ground" "text",
    "reporter_name" "text",
    "reporter_email" "text" NOT NULL,
    "reporter_user_id" "uuid" DEFAULT "auth"."uid"(),
    "good_faith_confirmed" boolean NOT NULL,
    "status" "public"."legal_notice_status" DEFAULT 'received'::"public"."legal_notice_status" NOT NULL,
    "factual_basis" "text",
    "policy_or_legal_ground" "text",
    "restriction_scope" "text",
    "restriction_duration" "text",
    "automation_used" boolean,
    "redress_information" "text",
    "outcome_summary" "text",
    "acknowledged_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "outcome_notified_at" timestamp with time zone,
    "decided_by" "uuid",
    "decided_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "legal_hold" boolean DEFAULT false NOT NULL,
    CONSTRAINT "legal_notices_content_url_check" CHECK ((("length"("content_url") >= 8) AND ("length"("content_url") <= 2000))),
    CONSTRAINT "legal_notices_explanation_check" CHECK ((("length"("explanation") >= 20) AND ("length"("explanation") <= 8000))),
    CONSTRAINT "legal_notices_good_faith_confirmed_check" CHECK ("good_faith_confirmed"),
    CONSTRAINT "legal_notices_reporter_email_check" CHECK ((("length"("reporter_email") >= 3) AND ("length"("reporter_email") <= 320)))
);


ALTER TABLE "public"."legal_notices" OWNER TO "postgres";


COMMENT ON TABLE "public"."legal_notices" IS 'Public DSA illegal-content, copyright, and image-right notices with reasoned moderation outcomes.';



CREATE TABLE IF NOT EXISTS "public"."location_taxonomy" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "region_key" "text" NOT NULL,
    "region_label" "text" NOT NULL,
    "city" "text" NOT NULL,
    "city_label" "text" NOT NULL,
    "neighborhood" "text" NOT NULL,
    "city_center_latitude" double precision NOT NULL,
    "city_center_longitude" double precision NOT NULL,
    "city_default_zoom" smallint NOT NULL,
    "is_active" boolean DEFAULT true NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "location_taxonomy_city_center_latitude_check" CHECK ((("city_center_latitude" >= ('-90'::integer)::double precision) AND ("city_center_latitude" <= (90)::double precision))),
    CONSTRAINT "location_taxonomy_city_center_longitude_check" CHECK ((("city_center_longitude" >= ('-180'::integer)::double precision) AND ("city_center_longitude" <= (180)::double precision))),
    CONSTRAINT "location_taxonomy_city_check" CHECK ((NULLIF("btrim"("city"), ''::"text") IS NOT NULL)),
    CONSTRAINT "location_taxonomy_city_default_zoom_check" CHECK ((("city_default_zoom" >= 1) AND ("city_default_zoom" <= 22))),
    CONSTRAINT "location_taxonomy_city_label_check" CHECK ((NULLIF("btrim"("city_label"), ''::"text") IS NOT NULL)),
    CONSTRAINT "location_taxonomy_neighborhood_check" CHECK ((NULLIF("btrim"("neighborhood"), ''::"text") IS NOT NULL)),
    CONSTRAINT "location_taxonomy_region_key_check" CHECK ((NULLIF("btrim"("region_key"), ''::"text") IS NOT NULL)),
    CONSTRAINT "location_taxonomy_region_label_check" CHECK ((NULLIF("btrim"("region_label"), ''::"text") IS NOT NULL))
);


ALTER TABLE "public"."location_taxonomy" OWNER TO "postgres";


COMMENT ON TABLE "public"."location_taxonomy" IS 'Canonical public region, city, and neighborhood taxonomy used for discovery filters and location cleanup review.';



CREATE TABLE IF NOT EXISTS "public"."media_rights_attestations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "entry_id" "uuid" NOT NULL,
    "contributor_id" "uuid" NOT NULL,
    "terms_version" "text" NOT NULL,
    "warrants_rights" boolean NOT NULL,
    "confirms_portrait_consent" boolean NOT NULL,
    "confirms_no_child_without_guardian_consent" boolean NOT NULL,
    "accepted_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "media_rights_attestations_confirms_no_child_without_guard_check" CHECK ("confirms_no_child_without_guardian_consent"),
    CONSTRAINT "media_rights_attestations_confirms_portrait_consent_check" CHECK ("confirms_portrait_consent"),
    CONSTRAINT "media_rights_attestations_warrants_rights_check" CHECK ("warrants_rights")
);


ALTER TABLE "public"."media_rights_attestations" OWNER TO "postgres";


COMMENT ON TABLE "public"."media_rights_attestations" IS 'Versioned contributor warranties and portrait/child consent confirmations for uploaded media.';



CREATE TABLE IF NOT EXISTS "public"."profiles" (
    "id" "uuid" NOT NULL,
    "display_name" "text" DEFAULT ''::"text" NOT NULL,
    "avatar_url" "text",
    "locale" "text" DEFAULT 'en'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "profiles_locale_check" CHECK (("locale" = ANY (ARRAY['en'::"text", 'pt'::"text"])))
);


ALTER TABLE "public"."profiles" OWNER TO "postgres";


COMMENT ON TABLE "public"."profiles" IS 'User-owned presentation and personalization data.';



CREATE OR REPLACE VIEW "public"."public_directory_entries" WITH ("security_barrier"='true') AS
 SELECT 'space'::"text" AS "entry_type",
    "spaces"."id",
    "spaces"."slug",
    "spaces"."name",
    "spaces"."acronym",
    "spaces"."status",
    "spaces"."primary_category",
    "spaces"."categories",
    "spaces"."neighborhood",
    "spaces"."city",
    "spaces"."description",
    "spaces"."entrance_criteria",
    "spaces"."organization_legal_form",
        CASE
            WHEN ("spaces"."location_visibility" = 'exact'::"text") THEN "spaces"."address"
            ELSE ''::"text"
        END AS "address",
        CASE
            WHEN ("spaces"."location_visibility" = 'exact'::"text") THEN "spaces"."postal_code"
            ELSE ''::"text"
        END AS "postal_code",
    "spaces"."website_url",
    "spaces"."contact_email",
    "spaces"."phone",
    "spaces"."location_visibility",
        CASE
            WHEN ("spaces"."location_visibility" = 'exact'::"text") THEN "spaces"."latitude"
            WHEN ("spaces"."location_visibility" = 'approximate'::"text") THEN "private"."project_public_coordinate"("spaces"."latitude", ("spaces"."slug" || ':lat'::"text"))
            ELSE NULL::double precision
        END AS "latitude",
        CASE
            WHEN ("spaces"."location_visibility" = 'exact'::"text") THEN "spaces"."longitude"
            WHEN ("spaces"."location_visibility" = 'approximate'::"text") THEN "private"."project_public_coordinate"("spaces"."longitude", ("spaces"."slug" || ':lng'::"text"))
            ELSE NULL::double precision
        END AS "longitude",
    "spaces"."tags",
    "spaces"."quote",
    "spaces"."activity_label",
    "spaces"."hours_label",
    "spaces"."activities",
    "spaces"."support_options",
    "spaces"."recommendations",
    "spaces"."public_position_status",
    "spaces"."public_position_text",
    "spaces"."religious_affiliation_status",
    "spaces"."religious_affiliation_text",
    false AS "is_umbrella",
    "spaces"."umbrella_organization_id",
    "spaces"."umbrella_relationship_label",
    "spaces"."umbrella_sort_order",
    "spaces"."umbrella_aliases",
    "spaces"."updated_at",
    ("spaces"."owner_user_id" IS NOT NULL) AS "has_verified_owner"
   FROM "public"."spaces"
  WHERE ("spaces"."status" = 'approved'::"text")
UNION ALL
 SELECT 'initiative'::"text" AS "entry_type",
    "initiatives"."id",
    "initiatives"."slug",
    "initiatives"."name",
    "initiatives"."acronym",
    "initiatives"."status",
    "initiatives"."primary_category",
    "initiatives"."categories",
    "initiatives"."neighborhood",
    "initiatives"."city",
    "initiatives"."description",
    "initiatives"."entrance_criteria",
    "initiatives"."organization_legal_form",
        CASE
            WHEN ("initiatives"."location_visibility" = 'exact'::"text") THEN "initiatives"."address"
            ELSE ''::"text"
        END AS "address",
        CASE
            WHEN ("initiatives"."location_visibility" = 'exact'::"text") THEN "initiatives"."postal_code"
            ELSE ''::"text"
        END AS "postal_code",
    "initiatives"."website_url",
    "initiatives"."contact_email",
    "initiatives"."phone",
    "initiatives"."location_visibility",
        CASE
            WHEN ("initiatives"."location_visibility" = 'exact'::"text") THEN "initiatives"."latitude"
            WHEN ("initiatives"."location_visibility" = 'approximate'::"text") THEN "private"."project_public_coordinate"("initiatives"."latitude", ("initiatives"."slug" || ':lat'::"text"))
            ELSE NULL::double precision
        END AS "latitude",
        CASE
            WHEN ("initiatives"."location_visibility" = 'exact'::"text") THEN "initiatives"."longitude"
            WHEN ("initiatives"."location_visibility" = 'approximate'::"text") THEN "private"."project_public_coordinate"("initiatives"."longitude", ("initiatives"."slug" || ':lng'::"text"))
            ELSE NULL::double precision
        END AS "longitude",
    "initiatives"."tags",
    "initiatives"."quote",
    "initiatives"."activity_label",
    "initiatives"."hours_label",
    "initiatives"."activities",
    "initiatives"."support_options",
    "initiatives"."recommendations",
    "initiatives"."public_position_status",
    "initiatives"."public_position_text",
    "initiatives"."religious_affiliation_status",
    "initiatives"."religious_affiliation_text",
    false AS "is_umbrella",
    "initiatives"."umbrella_organization_id",
    "initiatives"."umbrella_relationship_label",
    "initiatives"."umbrella_sort_order",
    "initiatives"."umbrella_aliases",
    "initiatives"."updated_at",
    ("initiatives"."owner_user_id" IS NOT NULL) AS "has_verified_owner"
   FROM "public"."initiatives"
  WHERE ("initiatives"."status" = 'approved'::"text")
UNION ALL
 SELECT 'umbrella_organization'::"text" AS "entry_type",
    "umbrella_organizations"."id",
    "umbrella_organizations"."slug",
    "umbrella_organizations"."name",
    "umbrella_organizations"."acronym",
    "umbrella_organizations"."status",
    "umbrella_organizations"."primary_category",
    "umbrella_organizations"."categories",
    "umbrella_organizations"."neighborhood",
    "umbrella_organizations"."city",
    "umbrella_organizations"."description",
    NULL::"text" AS "entrance_criteria",
    "umbrella_organizations"."organization_legal_form",
        CASE
            WHEN ("umbrella_organizations"."location_visibility" = 'exact'::"text") THEN "umbrella_organizations"."address"
            ELSE ''::"text"
        END AS "address",
        CASE
            WHEN ("umbrella_organizations"."location_visibility" = 'exact'::"text") THEN "umbrella_organizations"."postal_code"
            ELSE ''::"text"
        END AS "postal_code",
    "umbrella_organizations"."website_url",
    "umbrella_organizations"."contact_email",
    "umbrella_organizations"."phone",
    "umbrella_organizations"."location_visibility",
        CASE
            WHEN ("umbrella_organizations"."location_visibility" = 'exact'::"text") THEN "umbrella_organizations"."latitude"
            WHEN ("umbrella_organizations"."location_visibility" = 'approximate'::"text") THEN "private"."project_public_coordinate"("umbrella_organizations"."latitude", ("umbrella_organizations"."slug" || ':lat'::"text"))
            ELSE NULL::double precision
        END AS "latitude",
        CASE
            WHEN ("umbrella_organizations"."location_visibility" = 'exact'::"text") THEN "umbrella_organizations"."longitude"
            WHEN ("umbrella_organizations"."location_visibility" = 'approximate'::"text") THEN "private"."project_public_coordinate"("umbrella_organizations"."longitude", ("umbrella_organizations"."slug" || ':lng'::"text"))
            ELSE NULL::double precision
        END AS "longitude",
    "umbrella_organizations"."tags",
    "umbrella_organizations"."quote",
    "umbrella_organizations"."activity_label",
    "umbrella_organizations"."hours_label",
    "umbrella_organizations"."activities",
    "umbrella_organizations"."support_options",
    "umbrella_organizations"."recommendations",
    "umbrella_organizations"."public_position_status",
    "umbrella_organizations"."public_position_text",
    "umbrella_organizations"."religious_affiliation_status",
    "umbrella_organizations"."religious_affiliation_text",
    true AS "is_umbrella",
    NULL::"uuid" AS "umbrella_organization_id",
    NULL::"text" AS "umbrella_relationship_label",
    0 AS "umbrella_sort_order",
    "umbrella_organizations"."umbrella_aliases",
    "umbrella_organizations"."updated_at",
    false AS "has_verified_owner"
   FROM "public"."umbrella_organizations"
  WHERE ("umbrella_organizations"."status" = 'approved'::"text");


ALTER VIEW "public"."public_directory_entries" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."role_change_audit" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "target_user_id" "uuid" NOT NULL,
    "previous_role" "public"."app_role" NOT NULL,
    "new_role" "public"."app_role" NOT NULL,
    "changed_by_user_id" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "role_change_audit_role_change_required" CHECK (("previous_role" <> "new_role"))
);


ALTER TABLE "public"."role_change_audit" OWNER TO "postgres";


COMMENT ON TABLE "public"."role_change_audit" IS 'Audit trail for admin-managed application role changes.';



CREATE TABLE IF NOT EXISTS "public"."spaces_claims" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "space_id" "uuid" NOT NULL,
    "claimant_user_id" "uuid" NOT NULL,
    "status" "public"."organization_claim_status" DEFAULT 'pending'::"public"."organization_claim_status" NOT NULL,
    "relationship" "text" NOT NULL,
    "role_title" "text",
    "organization_email" "text" NOT NULL,
    "verification_note" "text" NOT NULL,
    "review_note" "text",
    "reviewed_by_user_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "reviewed_at" timestamp with time zone
);


ALTER TABLE "public"."spaces_claims" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."spaces_member_affiliations" (
    "user_id" "uuid" NOT NULL,
    "space_id" "uuid" NOT NULL,
    "relationship" "text" NOT NULL,
    "visibility" "text" DEFAULT 'organization_page'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "spaces_member_affiliations_relationship_check" CHECK (("relationship" = ANY (ARRAY['member'::"text", 'supporter'::"text", 'interested'::"text"]))),
    CONSTRAINT "spaces_member_affiliations_visibility_check" CHECK (("visibility" = ANY (ARRAY['private'::"text", 'organization_page'::"text"])))
);


ALTER TABLE "public"."spaces_member_affiliations" OWNER TO "postgres";


COMMENT ON TABLE "public"."spaces_member_affiliations" IS 'Private user-declared relationships with spaces. Non-private audiences are disabled pending versioned explicit consent.';



CREATE TABLE IF NOT EXISTS "public"."spaces_photos" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "space_id" "uuid" NOT NULL,
    "submitter_id" "uuid" NOT NULL,
    "object_path" "text" NOT NULL,
    "original_name" "text" NOT NULL,
    "mime_type" "text" NOT NULL,
    "byte_size" bigint NOT NULL,
    "sort_order" smallint NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "spaces_photos_byte_size_check" CHECK ((("byte_size" > 0) AND ("byte_size" <= 10485760))),
    CONSTRAINT "spaces_photos_sort_order_check" CHECK ((("sort_order" >= 0) AND ("sort_order" <= 2)))
);


ALTER TABLE "public"."spaces_photos" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."spaces_saved" (
    "user_id" "uuid" NOT NULL,
    "space_id" "uuid" NOT NULL,
    "saved_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."spaces_saved" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."team_join_requests" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "interests" "text"[] DEFAULT '{}'::"text"[] NOT NULL,
    "message" "text",
    "status" "text" DEFAULT 'new'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "team_join_requests_status_check" CHECK (("status" = ANY (ARRAY['new'::"text", 'contacted'::"text", 'closed'::"text"])))
);


ALTER TABLE "public"."team_join_requests" OWNER TO "postgres";


COMMENT ON TABLE "public"."team_join_requests" IS 'Authenticated interest from people who want to collaborate on Kintrae.';



CREATE TABLE IF NOT EXISTS "public"."user_roles" (
    "user_id" "uuid" NOT NULL,
    "role" "public"."app_role" DEFAULT 'member'::"public"."app_role" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."user_roles" OWNER TO "postgres";


COMMENT ON TABLE "public"."user_roles" IS 'Protected application authorization roles.';



ALTER TABLE ONLY "private"."anonymous_form_rate_limits"
    ADD CONSTRAINT "anonymous_form_rate_limits_pkey" PRIMARY KEY ("form_key", "fingerprint", "window_started_at");



ALTER TABLE ONLY "private"."retention_runs"
    ADD CONSTRAINT "retention_runs_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."community_idea_members"
    ADD CONSTRAINT "community_idea_members_idea_id_user_id_key" UNIQUE ("idea_id", "user_id");



ALTER TABLE ONLY "public"."community_idea_members"
    ADD CONSTRAINT "community_idea_members_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."community_idea_replies"
    ADD CONSTRAINT "community_idea_replies_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."community_idea_reports"
    ADD CONSTRAINT "community_idea_reports_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."community_idea_updates"
    ADD CONSTRAINT "community_idea_updates_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."community_ideas"
    ADD CONSTRAINT "community_ideas_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."community_ideas"
    ADD CONSTRAINT "community_ideas_slug_key" UNIQUE ("slug");



ALTER TABLE ONLY "public"."content_moderation_decisions"
    ADD CONSTRAINT "content_moderation_decisions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."data_rights_request_events"
    ADD CONSTRAINT "data_rights_request_events_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."data_rights_requests"
    ADD CONSTRAINT "data_rights_requests_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."directory_meta"
    ADD CONSTRAINT "directory_meta_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."initiatives_claims"
    ADD CONSTRAINT "initiatives_claims_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."initiatives_member_affiliations"
    ADD CONSTRAINT "initiatives_member_affiliations_pkey" PRIMARY KEY ("user_id", "initiative_id");



ALTER TABLE ONLY "public"."initiatives_photos"
    ADD CONSTRAINT "initiatives_photos_initiative_id_sort_order_key" UNIQUE ("initiative_id", "sort_order");



ALTER TABLE ONLY "public"."initiatives_photos"
    ADD CONSTRAINT "initiatives_photos_object_path_key" UNIQUE ("object_path");



ALTER TABLE ONLY "public"."initiatives_photos"
    ADD CONSTRAINT "initiatives_photos_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."initiatives"
    ADD CONSTRAINT "initiatives_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."initiatives_saved"
    ADD CONSTRAINT "initiatives_saved_pkey" PRIMARY KEY ("user_id", "initiative_id");



ALTER TABLE ONLY "public"."initiatives"
    ADD CONSTRAINT "initiatives_slug_key" UNIQUE ("slug");



ALTER TABLE ONLY "public"."legal_notice_events"
    ADD CONSTRAINT "legal_notice_events_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."legal_notices"
    ADD CONSTRAINT "legal_notices_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."location_taxonomy"
    ADD CONSTRAINT "location_taxonomy_city_neighborhood_key" UNIQUE ("city", "neighborhood");



ALTER TABLE ONLY "public"."location_taxonomy"
    ADD CONSTRAINT "location_taxonomy_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."media_rights_attestations"
    ADD CONSTRAINT "media_rights_attestations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."role_change_audit"
    ADD CONSTRAINT "role_change_audit_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."spaces_claims"
    ADD CONSTRAINT "spaces_claims_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."spaces_member_affiliations"
    ADD CONSTRAINT "spaces_member_affiliations_pkey" PRIMARY KEY ("user_id", "space_id");



ALTER TABLE ONLY "public"."spaces_photos"
    ADD CONSTRAINT "spaces_photos_object_path_key" UNIQUE ("object_path");



ALTER TABLE ONLY "public"."spaces_photos"
    ADD CONSTRAINT "spaces_photos_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."spaces_photos"
    ADD CONSTRAINT "spaces_photos_space_id_sort_order_key" UNIQUE ("space_id", "sort_order");



ALTER TABLE ONLY "public"."spaces"
    ADD CONSTRAINT "spaces_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."spaces_saved"
    ADD CONSTRAINT "spaces_saved_pkey" PRIMARY KEY ("user_id", "space_id");



ALTER TABLE ONLY "public"."spaces"
    ADD CONSTRAINT "spaces_slug_key" UNIQUE ("slug");



ALTER TABLE ONLY "public"."team_join_requests"
    ADD CONSTRAINT "team_join_requests_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."team_join_requests"
    ADD CONSTRAINT "team_join_requests_user_id_key" UNIQUE ("user_id");



ALTER TABLE ONLY "public"."umbrella_organizations"
    ADD CONSTRAINT "umbrella_organizations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."umbrella_organizations"
    ADD CONSTRAINT "umbrella_organizations_slug_key" UNIQUE ("slug");



ALTER TABLE ONLY "public"."user_roles"
    ADD CONSTRAINT "user_roles_pkey" PRIMARY KEY ("user_id");



CREATE INDEX "community_idea_members_user_id_idx" ON "public"."community_idea_members" USING "btree" ("user_id");



CREATE INDEX "community_idea_replies_idea_id_created_at_idx" ON "public"."community_idea_replies" USING "btree" ("idea_id", "created_at");



CREATE INDEX "community_idea_updates_idea_id_created_at_idx" ON "public"."community_idea_updates" USING "btree" ("idea_id", "created_at" DESC);



CREATE INDEX "community_ideas_created_by_idx" ON "public"."community_ideas" USING "btree" ("created_by");



CREATE INDEX "community_ideas_idea_type_status_idx" ON "public"."community_ideas" USING "btree" ("idea_type", "status");



CREATE INDEX "community_ideas_status_updated_at_idx" ON "public"."community_ideas" USING "btree" ("status", "updated_at" DESC);



CREATE INDEX "content_moderation_decisions_affected_user_idx" ON "public"."content_moderation_decisions" USING "btree" ("affected_user_id");



CREATE INDEX "content_moderation_decisions_content_idx" ON "public"."content_moderation_decisions" USING "btree" ("content_type", "content_id", "created_at" DESC);



CREATE INDEX "content_moderation_decisions_reviewer_idx" ON "public"."content_moderation_decisions" USING "btree" ("reviewer_id");



CREATE INDEX "data_rights_request_events_actor_idx" ON "public"."data_rights_request_events" USING "btree" ("actor_id");



CREATE INDEX "data_rights_request_events_request_idx" ON "public"."data_rights_request_events" USING "btree" ("request_id", "created_at");



CREATE INDEX "data_rights_requests_owner_idx" ON "public"."data_rights_requests" USING "btree" ("owner_id");



CREATE INDEX "data_rights_requests_requester_idx" ON "public"."data_rights_requests" USING "btree" ("requester_user_id");



CREATE INDEX "data_rights_requests_status_due_idx" ON "public"."data_rights_requests" USING "btree" ("status", "due_at");



CREATE UNIQUE INDEX "initiatives_claims_one_open_claim_per_user_idx" ON "public"."initiatives_claims" USING "btree" ("initiative_id", "claimant_user_id") WHERE ("status" = ANY (ARRAY['pending'::"public"."organization_claim_status", 'needs_information'::"public"."organization_claim_status"]));



CREATE INDEX "initiatives_claims_status_created_at_idx" ON "public"."initiatives_claims" USING "btree" ("status", "created_at");



CREATE INDEX "initiatives_is_umbrella_idx" ON "public"."initiatives" USING "btree" ("is_umbrella") WHERE ("is_umbrella" = true);



CREATE INDEX "initiatives_owner_user_id_idx" ON "public"."initiatives" USING "btree" ("owner_user_id");



CREATE INDEX "initiatives_photos_initiative_idx" ON "public"."initiatives_photos" USING "btree" ("initiative_id", "sort_order");



CREATE INDEX "initiatives_photos_submitter_idx" ON "public"."initiatives_photos" USING "btree" ("submitter_id");



CREATE INDEX "initiatives_primary_category_idx" ON "public"."initiatives" USING "btree" ("primary_category");



CREATE INDEX "initiatives_search_name_trgm_idx" ON "public"."initiatives" USING "gin" ("search_name" "extensions"."gin_trgm_ops");



CREATE INDEX "initiatives_search_vector_idx" ON "public"."initiatives" USING "gin" ("search_vector");



CREATE INDEX "initiatives_umbrella_initiative_id_idx" ON "public"."initiatives" USING "btree" ("umbrella_initiative_id") WHERE ("umbrella_initiative_id" IS NOT NULL);



CREATE INDEX "initiatives_umbrella_organization_id_idx" ON "public"."initiatives" USING "btree" ("umbrella_organization_id") WHERE ("umbrella_organization_id" IS NOT NULL);



CREATE INDEX "initiatives_umbrella_space_id_idx" ON "public"."initiatives" USING "btree" ("umbrella_space_id") WHERE ("umbrella_space_id" IS NOT NULL);



CREATE INDEX "legal_notice_events_actor_idx" ON "public"."legal_notice_events" USING "btree" ("actor_id");



CREATE INDEX "legal_notice_events_notice_created_idx" ON "public"."legal_notice_events" USING "btree" ("notice_id", "created_at");



CREATE INDEX "legal_notices_decided_by_idx" ON "public"."legal_notices" USING "btree" ("decided_by");



CREATE INDEX "legal_notices_reporter_idx" ON "public"."legal_notices" USING "btree" ("reporter_user_id");



CREATE INDEX "legal_notices_status_created_idx" ON "public"."legal_notices" USING "btree" ("status", "created_at" DESC);



CREATE INDEX "location_taxonomy_region_city_idx" ON "public"."location_taxonomy" USING "btree" ("region_key", "city");



CREATE INDEX "media_rights_attestations_contributor_idx" ON "public"."media_rights_attestations" USING "btree" ("contributor_id");



CREATE INDEX "role_change_audit_changed_by_created_at_idx" ON "public"."role_change_audit" USING "btree" ("changed_by_user_id", "created_at" DESC);



CREATE INDEX "role_change_audit_created_at_idx" ON "public"."role_change_audit" USING "btree" ("created_at" DESC);



CREATE INDEX "role_change_audit_target_created_at_idx" ON "public"."role_change_audit" USING "btree" ("target_user_id", "created_at" DESC);



CREATE UNIQUE INDEX "spaces_claims_one_open_claim_per_user_idx" ON "public"."spaces_claims" USING "btree" ("space_id", "claimant_user_id") WHERE ("status" = ANY (ARRAY['pending'::"public"."organization_claim_status", 'needs_information'::"public"."organization_claim_status"]));



CREATE INDEX "spaces_claims_status_created_at_idx" ON "public"."spaces_claims" USING "btree" ("status", "created_at");



CREATE INDEX "spaces_is_umbrella_idx" ON "public"."spaces" USING "btree" ("is_umbrella") WHERE ("is_umbrella" = true);



CREATE INDEX "spaces_owner_user_id_idx" ON "public"."spaces" USING "btree" ("owner_user_id");



CREATE INDEX "spaces_photos_space_idx" ON "public"."spaces_photos" USING "btree" ("space_id", "sort_order");



CREATE INDEX "spaces_photos_submitter_idx" ON "public"."spaces_photos" USING "btree" ("submitter_id");



CREATE INDEX "spaces_primary_category_idx" ON "public"."spaces" USING "btree" ("primary_category");



CREATE INDEX "spaces_search_name_trgm_idx" ON "public"."spaces" USING "gin" ("search_name" "extensions"."gin_trgm_ops");



CREATE INDEX "spaces_search_vector_idx" ON "public"."spaces" USING "gin" ("search_vector");



CREATE INDEX "spaces_umbrella_initiative_id_idx" ON "public"."spaces" USING "btree" ("umbrella_initiative_id") WHERE ("umbrella_initiative_id" IS NOT NULL);



CREATE INDEX "spaces_umbrella_organization_id_idx" ON "public"."spaces" USING "btree" ("umbrella_organization_id") WHERE ("umbrella_organization_id" IS NOT NULL);



CREATE INDEX "spaces_umbrella_space_id_idx" ON "public"."spaces" USING "btree" ("umbrella_space_id") WHERE ("umbrella_space_id" IS NOT NULL);



CREATE INDEX "umbrella_organizations_primary_category_idx" ON "public"."umbrella_organizations" USING "btree" ("primary_category");



CREATE INDEX "umbrella_organizations_search_name_trgm_idx" ON "public"."umbrella_organizations" USING "gin" ("search_name" "extensions"."gin_trgm_ops");



CREATE INDEX "umbrella_organizations_search_vector_idx" ON "public"."umbrella_organizations" USING "gin" ("search_vector");



CREATE OR REPLACE TRIGGER "community_idea_members_refresh_counts" AFTER INSERT OR DELETE OR UPDATE ON "public"."community_idea_members" FOR EACH ROW EXECUTE FUNCTION "private"."refresh_community_idea_counts"();



CREATE OR REPLACE TRIGGER "community_idea_members_set_updated_at" BEFORE UPDATE ON "public"."community_idea_members" FOR EACH ROW EXECUTE FUNCTION "private"."set_updated_at"();



CREATE OR REPLACE TRIGGER "community_idea_replies_set_updated_at" BEFORE UPDATE ON "public"."community_idea_replies" FOR EACH ROW EXECUTE FUNCTION "private"."set_updated_at"();



CREATE OR REPLACE TRIGGER "community_idea_reports_set_updated_at" BEFORE UPDATE ON "public"."community_idea_reports" FOR EACH ROW EXECUTE FUNCTION "private"."set_updated_at"();



CREATE OR REPLACE TRIGGER "community_idea_updates_refresh_counts" AFTER INSERT OR DELETE OR UPDATE ON "public"."community_idea_updates" FOR EACH ROW EXECUTE FUNCTION "private"."refresh_community_idea_counts"();



CREATE OR REPLACE TRIGGER "community_idea_updates_set_updated_at" BEFORE UPDATE ON "public"."community_idea_updates" FOR EACH ROW EXECUTE FUNCTION "private"."set_updated_at"();



CREATE OR REPLACE TRIGGER "community_ideas_set_updated_at" BEFORE UPDATE ON "public"."community_ideas" FOR EACH ROW EXECUTE FUNCTION "private"."set_updated_at"();



CREATE OR REPLACE TRIGGER "data_rights_requests_record_received" AFTER INSERT ON "public"."data_rights_requests" FOR EACH ROW EXECUTE FUNCTION "private"."record_data_rights_request_received"();



CREATE OR REPLACE TRIGGER "data_rights_requests_record_update" AFTER UPDATE ON "public"."data_rights_requests" FOR EACH ROW EXECUTE FUNCTION "private"."record_data_rights_request_update"();



CREATE OR REPLACE TRIGGER "initiatives_bump_directory_version" AFTER INSERT OR DELETE OR UPDATE ON "public"."initiatives" FOR EACH STATEMENT EXECUTE FUNCTION "private"."bump_directory_version"();



CREATE OR REPLACE TRIGGER "initiatives_member_affiliations_set_updated_at" BEFORE UPDATE ON "public"."initiatives_member_affiliations" FOR EACH ROW EXECUTE FUNCTION "private"."set_updated_at"();



CREATE OR REPLACE TRIGGER "initiatives_photos_enforce_limit" BEFORE INSERT ON "public"."initiatives_photos" FOR EACH ROW EXECUTE FUNCTION "private"."enforce_initiative_photo_limit"();



CREATE OR REPLACE TRIGGER "initiatives_protect_owner_managed_fields" BEFORE UPDATE ON "public"."initiatives" FOR EACH ROW EXECUTE FUNCTION "private"."protect_owner_managed_fields"();



CREATE OR REPLACE TRIGGER "initiatives_protect_umbrella_managed_fields" BEFORE INSERT OR UPDATE ON "public"."initiatives" FOR EACH ROW EXECUTE FUNCTION "private"."protect_umbrella_managed_fields"();



CREATE OR REPLACE TRIGGER "initiatives_set_search_fields" BEFORE INSERT OR UPDATE OF "name", "acronym", "umbrella_aliases", "categories", "neighborhood", "city", "description" ON "public"."initiatives" FOR EACH ROW EXECUTE FUNCTION "private"."set_directory_search_fields"();



CREATE OR REPLACE TRIGGER "initiatives_set_updated_at" BEFORE UPDATE ON "public"."initiatives" FOR EACH ROW EXECUTE FUNCTION "private"."set_updated_at"();



CREATE OR REPLACE TRIGGER "location_taxonomy_set_updated_at" BEFORE UPDATE ON "public"."location_taxonomy" FOR EACH ROW EXECUTE FUNCTION "private"."set_updated_at"();



CREATE OR REPLACE TRIGGER "profiles_set_updated_at" BEFORE UPDATE ON "public"."profiles" FOR EACH ROW EXECUTE FUNCTION "private"."set_updated_at"();



CREATE OR REPLACE TRIGGER "spaces_bump_directory_version" AFTER INSERT OR DELETE OR UPDATE ON "public"."spaces" FOR EACH STATEMENT EXECUTE FUNCTION "private"."bump_directory_version"();



CREATE OR REPLACE TRIGGER "spaces_member_affiliations_set_updated_at" BEFORE UPDATE ON "public"."spaces_member_affiliations" FOR EACH ROW EXECUTE FUNCTION "private"."set_updated_at"();



CREATE OR REPLACE TRIGGER "spaces_photos_enforce_limit" BEFORE INSERT ON "public"."spaces_photos" FOR EACH ROW EXECUTE FUNCTION "private"."enforce_space_photo_limit"();



CREATE OR REPLACE TRIGGER "spaces_protect_owner_managed_fields" BEFORE UPDATE ON "public"."spaces" FOR EACH ROW EXECUTE FUNCTION "private"."protect_owner_managed_fields"();



CREATE OR REPLACE TRIGGER "spaces_protect_umbrella_managed_fields" BEFORE INSERT OR UPDATE ON "public"."spaces" FOR EACH ROW EXECUTE FUNCTION "private"."protect_umbrella_managed_fields"();



CREATE OR REPLACE TRIGGER "spaces_set_search_fields" BEFORE INSERT OR UPDATE OF "name", "acronym", "umbrella_aliases", "categories", "neighborhood", "city", "description" ON "public"."spaces" FOR EACH ROW EXECUTE FUNCTION "private"."set_directory_search_fields"();



CREATE OR REPLACE TRIGGER "spaces_set_updated_at" BEFORE UPDATE ON "public"."spaces" FOR EACH ROW EXECUTE FUNCTION "private"."set_updated_at"();



CREATE OR REPLACE TRIGGER "team_join_requests_set_updated_at" BEFORE UPDATE ON "public"."team_join_requests" FOR EACH ROW EXECUTE FUNCTION "private"."set_updated_at"();



CREATE OR REPLACE TRIGGER "umbrella_organizations_bump_directory_version" AFTER INSERT OR DELETE OR UPDATE ON "public"."umbrella_organizations" FOR EACH STATEMENT EXECUTE FUNCTION "private"."bump_directory_version"();



CREATE OR REPLACE TRIGGER "umbrella_organizations_set_search_fields" BEFORE INSERT OR UPDATE OF "name", "acronym", "umbrella_aliases", "categories", "neighborhood", "city", "description" ON "public"."umbrella_organizations" FOR EACH ROW EXECUTE FUNCTION "private"."set_directory_search_fields"();



CREATE OR REPLACE TRIGGER "umbrella_organizations_set_updated_at" BEFORE UPDATE ON "public"."umbrella_organizations" FOR EACH ROW EXECUTE FUNCTION "private"."set_updated_at"();



CREATE OR REPLACE TRIGGER "user_roles_audit_admin_role_change" AFTER UPDATE OF "role" ON "public"."user_roles" FOR EACH ROW WHEN (("old"."role" IS DISTINCT FROM "new"."role")) EXECUTE FUNCTION "private"."audit_admin_user_role_change"();



CREATE OR REPLACE TRIGGER "user_roles_set_updated_at" BEFORE UPDATE ON "public"."user_roles" FOR EACH ROW EXECUTE FUNCTION "private"."set_updated_at"();



ALTER TABLE ONLY "public"."community_idea_members"
    ADD CONSTRAINT "community_idea_members_idea_id_fkey" FOREIGN KEY ("idea_id") REFERENCES "public"."community_ideas"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."community_idea_members"
    ADD CONSTRAINT "community_idea_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."community_idea_replies"
    ADD CONSTRAINT "community_idea_replies_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."community_idea_replies"
    ADD CONSTRAINT "community_idea_replies_idea_id_fkey" FOREIGN KEY ("idea_id") REFERENCES "public"."community_ideas"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."community_idea_reports"
    ADD CONSTRAINT "community_idea_reports_idea_id_fkey" FOREIGN KEY ("idea_id") REFERENCES "public"."community_ideas"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."community_idea_reports"
    ADD CONSTRAINT "community_idea_reports_reporter_id_fkey" FOREIGN KEY ("reporter_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."community_idea_updates"
    ADD CONSTRAINT "community_idea_updates_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."community_idea_updates"
    ADD CONSTRAINT "community_idea_updates_idea_id_fkey" FOREIGN KEY ("idea_id") REFERENCES "public"."community_ideas"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."community_ideas"
    ADD CONSTRAINT "community_ideas_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."community_ideas"
    ADD CONSTRAINT "community_ideas_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "auth"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."content_moderation_decisions"
    ADD CONSTRAINT "content_moderation_decisions_affected_user_id_fkey" FOREIGN KEY ("affected_user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."content_moderation_decisions"
    ADD CONSTRAINT "content_moderation_decisions_reviewer_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "auth"."users"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."data_rights_request_events"
    ADD CONSTRAINT "data_rights_request_events_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."data_rights_request_events"
    ADD CONSTRAINT "data_rights_request_events_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "public"."data_rights_requests"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."data_rights_requests"
    ADD CONSTRAINT "data_rights_requests_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."data_rights_requests"
    ADD CONSTRAINT "data_rights_requests_requester_user_id_fkey" FOREIGN KEY ("requester_user_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."initiatives_claims"
    ADD CONSTRAINT "initiatives_claims_claimant_user_id_fkey" FOREIGN KEY ("claimant_user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."initiatives_claims"
    ADD CONSTRAINT "initiatives_claims_initiative_id_fkey" FOREIGN KEY ("initiative_id") REFERENCES "public"."initiatives"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."initiatives_claims"
    ADD CONSTRAINT "initiatives_claims_reviewed_by_user_id_fkey" FOREIGN KEY ("reviewed_by_user_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."initiatives_member_affiliations"
    ADD CONSTRAINT "initiatives_member_affiliations_initiative_id_fkey" FOREIGN KEY ("initiative_id") REFERENCES "public"."initiatives"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."initiatives_member_affiliations"
    ADD CONSTRAINT "initiatives_member_affiliations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."initiatives"
    ADD CONSTRAINT "initiatives_owner_user_id_fkey" FOREIGN KEY ("owner_user_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."initiatives_photos"
    ADD CONSTRAINT "initiatives_photos_initiative_id_fkey" FOREIGN KEY ("initiative_id") REFERENCES "public"."initiatives"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."initiatives_photos"
    ADD CONSTRAINT "initiatives_photos_submitter_id_fkey" FOREIGN KEY ("submitter_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."initiatives_saved"
    ADD CONSTRAINT "initiatives_saved_initiative_id_fkey" FOREIGN KEY ("initiative_id") REFERENCES "public"."initiatives"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."initiatives_saved"
    ADD CONSTRAINT "initiatives_saved_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."initiatives"
    ADD CONSTRAINT "initiatives_submitter_id_fkey" FOREIGN KEY ("submitter_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."initiatives"
    ADD CONSTRAINT "initiatives_umbrella_organization_id_fkey" FOREIGN KEY ("umbrella_organization_id") REFERENCES "public"."umbrella_organizations"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."legal_notice_events"
    ADD CONSTRAINT "legal_notice_events_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."legal_notice_events"
    ADD CONSTRAINT "legal_notice_events_notice_id_fkey" FOREIGN KEY ("notice_id") REFERENCES "public"."legal_notices"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."legal_notices"
    ADD CONSTRAINT "legal_notices_decided_by_fkey" FOREIGN KEY ("decided_by") REFERENCES "auth"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."legal_notices"
    ADD CONSTRAINT "legal_notices_reporter_user_id_fkey" FOREIGN KEY ("reporter_user_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."media_rights_attestations"
    ADD CONSTRAINT "media_rights_attestations_contributor_id_fkey" FOREIGN KEY ("contributor_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."role_change_audit"
    ADD CONSTRAINT "role_change_audit_changed_by_user_id_fkey" FOREIGN KEY ("changed_by_user_id") REFERENCES "auth"."users"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."role_change_audit"
    ADD CONSTRAINT "role_change_audit_target_user_id_fkey" FOREIGN KEY ("target_user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."spaces_claims"
    ADD CONSTRAINT "spaces_claims_claimant_user_id_fkey" FOREIGN KEY ("claimant_user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."spaces_claims"
    ADD CONSTRAINT "spaces_claims_reviewed_by_user_id_fkey" FOREIGN KEY ("reviewed_by_user_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."spaces_claims"
    ADD CONSTRAINT "spaces_claims_space_id_fkey" FOREIGN KEY ("space_id") REFERENCES "public"."spaces"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."spaces_member_affiliations"
    ADD CONSTRAINT "spaces_member_affiliations_space_id_fkey" FOREIGN KEY ("space_id") REFERENCES "public"."spaces"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."spaces_member_affiliations"
    ADD CONSTRAINT "spaces_member_affiliations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."spaces"
    ADD CONSTRAINT "spaces_owner_user_id_fkey" FOREIGN KEY ("owner_user_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."spaces_photos"
    ADD CONSTRAINT "spaces_photos_space_id_fkey" FOREIGN KEY ("space_id") REFERENCES "public"."spaces"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."spaces_photos"
    ADD CONSTRAINT "spaces_photos_submitter_id_fkey" FOREIGN KEY ("submitter_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."spaces_saved"
    ADD CONSTRAINT "spaces_saved_space_id_fkey" FOREIGN KEY ("space_id") REFERENCES "public"."spaces"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."spaces_saved"
    ADD CONSTRAINT "spaces_saved_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."spaces"
    ADD CONSTRAINT "spaces_submitter_id_fkey" FOREIGN KEY ("submitter_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."spaces"
    ADD CONSTRAINT "spaces_umbrella_organization_id_fkey" FOREIGN KEY ("umbrella_organization_id") REFERENCES "public"."umbrella_organizations"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."team_join_requests"
    ADD CONSTRAINT "team_join_requests_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."user_roles"
    ADD CONSTRAINT "user_roles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



CREATE POLICY "Directory meta is public" ON "public"."directory_meta" FOR SELECT TO "authenticated", "anon" USING (true);



ALTER TABLE "public"."community_idea_members" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "community_idea_members_delete_own" ON "public"."community_idea_members" FOR DELETE TO "authenticated" USING (("user_id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "community_idea_members_insert_own" ON "public"."community_idea_members" FOR INSERT TO "authenticated" WITH CHECK ((("user_id" = ( SELECT "auth"."uid"() AS "uid")) AND ("public_posting_age_confirmed_at" IS NOT NULL) AND (EXISTS ( SELECT 1
   FROM "public"."community_ideas"
  WHERE (("community_ideas"."id" = "community_idea_members"."idea_id") AND ("community_ideas"."status" = ANY (ARRAY['open'::"text", 'paused'::"text", 'launched'::"text"])))))));



CREATE POLICY "community_idea_members_select_curator" ON "public"."community_idea_members" FOR SELECT TO "authenticated" USING ("private"."has_role"('curator'::"public"."app_role"));



CREATE POLICY "community_idea_members_select_own" ON "public"."community_idea_members" FOR SELECT TO "authenticated" USING (("user_id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "community_idea_members_update_own" ON "public"."community_idea_members" FOR UPDATE TO "authenticated" USING (("user_id" = ( SELECT "auth"."uid"() AS "uid"))) WITH CHECK ((("user_id" = ( SELECT "auth"."uid"() AS "uid")) AND ("visibility" = 'private'::"text")));



ALTER TABLE "public"."community_idea_replies" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "community_idea_replies_insert_member" ON "public"."community_idea_replies" FOR INSERT TO "authenticated" WITH CHECK ((("author_id" = ( SELECT "auth"."uid"() AS "uid")) AND ("public_posting_age_confirmed_at" IS NOT NULL) AND (EXISTS ( SELECT 1
   FROM "public"."community_ideas"
  WHERE (("community_ideas"."id" = "community_idea_replies"."idea_id") AND ("community_ideas"."status" = ANY (ARRAY['open'::"text", 'paused'::"text", 'launched'::"text"])) AND (("community_ideas"."created_by" = ( SELECT "auth"."uid"() AS "uid")) OR (EXISTS ( SELECT 1
           FROM "public"."community_idea_members"
          WHERE (("community_idea_members"."idea_id" = "community_ideas"."id") AND ("community_idea_members"."user_id" = ( SELECT "auth"."uid"() AS "uid")))))))))));



CREATE POLICY "community_idea_replies_select_public" ON "public"."community_idea_replies" FOR SELECT TO "authenticated", "anon" USING ((("is_hidden" = false) AND (EXISTS ( SELECT 1
   FROM "public"."community_ideas"
  WHERE (("community_ideas"."id" = "community_idea_replies"."idea_id") AND ("community_ideas"."status" = ANY (ARRAY['open'::"text", 'paused'::"text", 'launched'::"text"])))))));



CREATE POLICY "community_idea_replies_update_curator" ON "public"."community_idea_replies" FOR UPDATE TO "authenticated" USING ("private"."has_role"('curator'::"public"."app_role")) WITH CHECK ("private"."has_role"('curator'::"public"."app_role"));



ALTER TABLE "public"."community_idea_reports" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "community_idea_reports_insert_authenticated" ON "public"."community_idea_reports" FOR INSERT TO "authenticated" WITH CHECK (("reporter_id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "community_idea_reports_select_curator" ON "public"."community_idea_reports" FOR SELECT TO "authenticated" USING ("private"."has_role"('curator'::"public"."app_role"));



CREATE POLICY "community_idea_reports_update_curator" ON "public"."community_idea_reports" FOR UPDATE TO "authenticated" USING ("private"."has_role"('curator'::"public"."app_role")) WITH CHECK ("private"."has_role"('curator'::"public"."app_role"));



ALTER TABLE "public"."community_idea_updates" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "community_idea_updates_insert_owner" ON "public"."community_idea_updates" FOR INSERT TO "authenticated" WITH CHECK ((("author_id" = ( SELECT "auth"."uid"() AS "uid")) AND ("public_posting_age_confirmed_at" IS NOT NULL) AND (EXISTS ( SELECT 1
   FROM "public"."community_ideas"
  WHERE (("community_ideas"."id" = "community_idea_updates"."idea_id") AND ("community_ideas"."created_by" = ( SELECT "auth"."uid"() AS "uid")) AND ("community_ideas"."status" = ANY (ARRAY['open'::"text", 'paused'::"text", 'launched'::"text"])))))));



CREATE POLICY "community_idea_updates_select_public" ON "public"."community_idea_updates" FOR SELECT TO "authenticated", "anon" USING ((("is_hidden" = false) AND (EXISTS ( SELECT 1
   FROM "public"."community_ideas"
  WHERE (("community_ideas"."id" = "community_idea_updates"."idea_id") AND ("community_ideas"."status" = ANY (ARRAY['open'::"text", 'paused'::"text", 'launched'::"text"])))))));



CREATE POLICY "community_idea_updates_update_curator" ON "public"."community_idea_updates" FOR UPDATE TO "authenticated" USING ("private"."has_role"('curator'::"public"."app_role")) WITH CHECK ("private"."has_role"('curator'::"public"."app_role"));



ALTER TABLE "public"."community_ideas" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "community_ideas_delete_owner" ON "public"."community_ideas" FOR DELETE TO "authenticated" USING (("created_by" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "community_ideas_insert_own" ON "public"."community_ideas" FOR INSERT TO "authenticated" WITH CHECK ((("created_by" = ( SELECT "auth"."uid"() AS "uid")) AND ("status" = ANY (ARRAY['draft'::"text", 'pending_review'::"text", 'open'::"text"])) AND (("status" <> ALL (ARRAY['open'::"text", 'paused'::"text", 'launched'::"text"])) OR ("public_posting_age_confirmed_at" IS NOT NULL))));



CREATE POLICY "community_ideas_select_curator" ON "public"."community_ideas" FOR SELECT TO "authenticated" USING (( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role"));



CREATE POLICY "community_ideas_select_owner" ON "public"."community_ideas" FOR SELECT TO "authenticated" USING (("created_by" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "community_ideas_select_public" ON "public"."community_ideas" FOR SELECT TO "authenticated", "anon" USING (("status" = ANY (ARRAY['open'::"text", 'paused'::"text", 'launched'::"text"])));



CREATE POLICY "community_ideas_update_curator" ON "public"."community_ideas" FOR UPDATE TO "authenticated" USING (( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role")) WITH CHECK (( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role"));



CREATE POLICY "community_ideas_update_owner" ON "public"."community_ideas" FOR UPDATE TO "authenticated" USING ((("created_by" = ( SELECT "auth"."uid"() AS "uid")) AND ("status" = ANY (ARRAY['draft'::"text", 'pending_review'::"text", 'open'::"text", 'paused'::"text"])))) WITH CHECK ((("created_by" = ( SELECT "auth"."uid"() AS "uid")) AND ("status" = ANY (ARRAY['draft'::"text", 'pending_review'::"text", 'open'::"text", 'paused'::"text"])) AND (("status" <> ALL (ARRAY['open'::"text", 'paused'::"text", 'launched'::"text"])) OR ("public_posting_age_confirmed_at" IS NOT NULL))));



ALTER TABLE "public"."content_moderation_decisions" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "content_moderation_decisions_insert_curator" ON "public"."content_moderation_decisions" FOR INSERT TO "authenticated" WITH CHECK (("private"."has_role"('curator'::"public"."app_role") AND ("reviewer_id" = ( SELECT "auth"."uid"() AS "uid"))));



CREATE POLICY "content_moderation_decisions_select_affected_or_curator" ON "public"."content_moderation_decisions" FOR SELECT TO "authenticated" USING ((("affected_user_id" = ( SELECT "auth"."uid"() AS "uid")) OR "private"."has_role"('curator'::"public"."app_role")));



ALTER TABLE "public"."data_rights_request_events" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "data_rights_request_events_insert_curator" ON "public"."data_rights_request_events" FOR INSERT TO "authenticated" WITH CHECK (("private"."has_role"('curator'::"public"."app_role") AND ("actor_id" = ( SELECT "auth"."uid"() AS "uid"))));



CREATE POLICY "data_rights_request_events_select_curator" ON "public"."data_rights_request_events" FOR SELECT TO "authenticated" USING ("private"."has_role"('curator'::"public"."app_role"));



ALTER TABLE "public"."data_rights_requests" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "data_rights_requests_insert_public" ON "public"."data_rights_requests" FOR INSERT TO "authenticated", "anon" WITH CHECK ((("status" = 'received'::"public"."data_rights_request_status") AND ("owner_id" IS NULL) AND ("decided_at" IS NULL) AND (("requester_user_id" IS NULL) OR ("requester_user_id" = ( SELECT "auth"."uid"() AS "uid")))));



CREATE POLICY "data_rights_requests_select_requester_or_curator" ON "public"."data_rights_requests" FOR SELECT TO "authenticated" USING ((("requester_user_id" = ( SELECT "auth"."uid"() AS "uid")) OR "private"."has_role"('curator'::"public"."app_role")));



CREATE POLICY "data_rights_requests_update_curator" ON "public"."data_rights_requests" FOR UPDATE TO "authenticated" USING ("private"."has_role"('curator'::"public"."app_role")) WITH CHECK ("private"."has_role"('curator'::"public"."app_role"));



ALTER TABLE "public"."directory_meta" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."initiatives" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."initiatives_claims" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "initiatives_claims_insert_own" ON "public"."initiatives_claims" FOR INSERT TO "authenticated" WITH CHECK ((("claimant_user_id" = ( SELECT "auth"."uid"() AS "uid")) AND ("status" = 'pending'::"public"."organization_claim_status") AND (EXISTS ( SELECT 1
   FROM "public"."initiatives"
  WHERE (("initiatives"."id" = "initiatives_claims"."initiative_id") AND ("initiatives"."status" = 'approved'::"text") AND ("initiatives"."owner_user_id" IS NULL))))));



CREATE POLICY "initiatives_claims_select_own_or_curator" ON "public"."initiatives_claims" FOR SELECT TO "authenticated" USING ((("claimant_user_id" = ( SELECT "auth"."uid"() AS "uid")) OR ( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role")));



CREATE POLICY "initiatives_delete_own_pending_review" ON "public"."initiatives" FOR DELETE TO "authenticated" USING (((( SELECT "auth"."uid"() AS "uid") = "submitter_id") AND ("status" = 'pending_review'::"text")));



CREATE POLICY "initiatives_insert_own_pending_review" ON "public"."initiatives" FOR INSERT TO "authenticated" WITH CHECK (((( SELECT "auth"."uid"() AS "uid") = "submitter_id") AND ("status" = 'pending_review'::"text")));



ALTER TABLE "public"."initiatives_member_affiliations" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "initiatives_member_affiliations_delete_own" ON "public"."initiatives_member_affiliations" FOR DELETE TO "authenticated" USING (("user_id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "initiatives_member_affiliations_select_authenticated" ON "public"."initiatives_member_affiliations" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "initiatives_member_affiliations_select_curator" ON "public"."initiatives_member_affiliations" FOR SELECT TO "authenticated" USING ("private"."has_role"('curator'::"public"."app_role"));



CREATE POLICY "initiatives_member_affiliations_select_own" ON "public"."initiatives_member_affiliations" FOR SELECT TO "authenticated" USING (("user_id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "initiatives_member_affiliations_update_own" ON "public"."initiatives_member_affiliations" FOR UPDATE TO "authenticated" USING (("user_id" = ( SELECT "auth"."uid"() AS "uid"))) WITH CHECK ((("user_id" = ( SELECT "auth"."uid"() AS "uid")) AND ("visibility" = 'private'::"text")));



ALTER TABLE "public"."initiatives_photos" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "initiatives_photos_delete_editable" ON "public"."initiatives_photos" FOR DELETE TO "authenticated" USING (((("submitter_id" = ( SELECT "auth"."uid"() AS "uid")) AND ( SELECT "private"."directory_entry_exists_for_photo"("initiatives_photos"."initiative_id", ( SELECT "auth"."uid"() AS "uid")) AS "directory_entry_exists_for_photo")) OR (( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role") AND ( SELECT "private"."can_update_directory_entry_logo"("initiatives_photos"."initiative_id") AS "can_update_directory_entry_logo"))));



CREATE POLICY "initiatives_photos_insert_editable" ON "public"."initiatives_photos" FOR INSERT TO "authenticated" WITH CHECK ((("submitter_id" = ( SELECT "auth"."uid"() AS "uid")) AND (( SELECT "private"."directory_entry_exists_for_photo"("initiatives_photos"."initiative_id", ( SELECT "auth"."uid"() AS "uid")) AS "directory_entry_exists_for_photo") OR (( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role") AND ( SELECT "private"."can_update_directory_entry_logo"("initiatives_photos"."initiative_id") AS "can_update_directory_entry_logo")))));



CREATE POLICY "initiatives_photos_select_own_or_curator" ON "public"."initiatives_photos" FOR SELECT TO "authenticated" USING (((( SELECT "auth"."uid"() AS "uid") = "submitter_id") OR ( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role")));



ALTER TABLE "public"."initiatives_saved" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "initiatives_saved_delete_own" ON "public"."initiatives_saved" FOR DELETE TO "authenticated" USING (("user_id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "initiatives_saved_insert_own" ON "public"."initiatives_saved" FOR INSERT TO "authenticated" WITH CHECK ((("user_id" = ( SELECT "auth"."uid"() AS "uid")) AND (EXISTS ( SELECT 1
   FROM "public"."initiatives"
  WHERE (("initiatives"."id" = "initiatives_saved"."initiative_id") AND ("initiatives"."status" = 'approved'::"text"))))));



CREATE POLICY "initiatives_saved_select_own" ON "public"."initiatives_saved" FOR SELECT TO "authenticated" USING (("user_id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "initiatives_select_scoped" ON "public"."initiatives" FOR SELECT TO "authenticated" USING (((( SELECT "auth"."uid"() AS "uid") = "submitter_id") OR (( SELECT "auth"."uid"() AS "uid") = "owner_user_id") OR ( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role")));



CREATE POLICY "initiatives_update_curator" ON "public"."initiatives" FOR UPDATE TO "authenticated" USING ("private"."has_role"('curator'::"public"."app_role")) WITH CHECK ("private"."has_role"('curator'::"public"."app_role"));



CREATE POLICY "initiatives_update_own_pending_review" ON "public"."initiatives" FOR UPDATE TO "authenticated" USING (((( SELECT "auth"."uid"() AS "uid") = "submitter_id") AND ("status" = 'pending_review'::"text"))) WITH CHECK (((( SELECT "auth"."uid"() AS "uid") = "submitter_id") AND ("status" = 'pending_review'::"text")));



ALTER TABLE "public"."legal_notice_events" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "legal_notice_events_insert_curator" ON "public"."legal_notice_events" FOR INSERT TO "authenticated" WITH CHECK (("private"."has_role"('curator'::"public"."app_role") AND ("actor_id" = ( SELECT "auth"."uid"() AS "uid"))));



CREATE POLICY "legal_notice_events_select_curator" ON "public"."legal_notice_events" FOR SELECT TO "authenticated" USING ("private"."has_role"('curator'::"public"."app_role"));



ALTER TABLE "public"."legal_notices" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "legal_notices_insert_public" ON "public"."legal_notices" FOR INSERT TO "authenticated", "anon" WITH CHECK (((("reporter_user_id" IS NULL) OR ("reporter_user_id" = ( SELECT "auth"."uid"() AS "uid"))) AND ("status" = 'received'::"public"."legal_notice_status") AND ("decided_by" IS NULL) AND ("decided_at" IS NULL)));



CREATE POLICY "legal_notices_select_curator" ON "public"."legal_notices" FOR SELECT TO "authenticated" USING ("private"."has_role"('curator'::"public"."app_role"));



CREATE POLICY "legal_notices_update_curator" ON "public"."legal_notices" FOR UPDATE TO "authenticated" USING ("private"."has_role"('curator'::"public"."app_role")) WITH CHECK (("private"."has_role"('curator'::"public"."app_role") AND (("decided_by" IS NULL) OR ("decided_by" = ( SELECT "auth"."uid"() AS "uid")))));



ALTER TABLE "public"."location_taxonomy" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "location_taxonomy_select_active" ON "public"."location_taxonomy" FOR SELECT TO "authenticated", "anon" USING ("is_active");



ALTER TABLE "public"."media_rights_attestations" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "media_rights_attestations_insert_own" ON "public"."media_rights_attestations" FOR INSERT TO "authenticated" WITH CHECK ((("contributor_id" = ( SELECT "auth"."uid"() AS "uid")) AND ((EXISTS ( SELECT 1
   FROM "public"."spaces"
  WHERE (("spaces"."id" = "media_rights_attestations"."entry_id") AND ("spaces"."submitter_id" = ( SELECT "auth"."uid"() AS "uid"))))) OR (EXISTS ( SELECT 1
   FROM "public"."initiatives"
  WHERE (("initiatives"."id" = "media_rights_attestations"."entry_id") AND ("initiatives"."submitter_id" = ( SELECT "auth"."uid"() AS "uid"))))))));



CREATE POLICY "media_rights_attestations_select_own_or_curator" ON "public"."media_rights_attestations" FOR SELECT TO "authenticated" USING ((("contributor_id" = ( SELECT "auth"."uid"() AS "uid")) OR "private"."has_role"('curator'::"public"."app_role")));



ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "profiles_select_member_affiliations_authenticated" ON "public"."profiles" FOR SELECT TO "authenticated" USING (((EXISTS ( SELECT 1
   FROM "public"."spaces_member_affiliations"
  WHERE ("spaces_member_affiliations"."user_id" = "profiles"."id"))) OR (EXISTS ( SELECT 1
   FROM "public"."initiatives_member_affiliations"
  WHERE ("initiatives_member_affiliations"."user_id" = "profiles"."id")))));



CREATE POLICY "profiles_select_own" ON "public"."profiles" FOR SELECT TO "authenticated" USING ((( SELECT "auth"."uid"() AS "uid") = "id"));



CREATE POLICY "profiles_update_own" ON "public"."profiles" FOR UPDATE TO "authenticated" USING ((( SELECT "auth"."uid"() AS "uid") = "id")) WITH CHECK ((( SELECT "auth"."uid"() AS "uid") = "id"));



ALTER TABLE "public"."role_change_audit" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "role_change_audit_select_admin" ON "public"."role_change_audit" FOR SELECT TO "authenticated" USING (( SELECT "private"."has_role"('admin'::"public"."app_role") AS "has_role"));



ALTER TABLE "public"."spaces" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."spaces_claims" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "spaces_claims_insert_own" ON "public"."spaces_claims" FOR INSERT TO "authenticated" WITH CHECK ((("claimant_user_id" = ( SELECT "auth"."uid"() AS "uid")) AND ("status" = 'pending'::"public"."organization_claim_status") AND (EXISTS ( SELECT 1
   FROM "public"."spaces"
  WHERE (("spaces"."id" = "spaces_claims"."space_id") AND ("spaces"."status" = 'approved'::"text") AND ("spaces"."owner_user_id" IS NULL))))));



CREATE POLICY "spaces_claims_select_own_or_curator" ON "public"."spaces_claims" FOR SELECT TO "authenticated" USING ((("claimant_user_id" = ( SELECT "auth"."uid"() AS "uid")) OR ( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role")));



CREATE POLICY "spaces_delete_own_pending_review" ON "public"."spaces" FOR DELETE TO "authenticated" USING (((( SELECT "auth"."uid"() AS "uid") = "submitter_id") AND ("status" = 'pending_review'::"text")));



CREATE POLICY "spaces_insert_own_pending_review" ON "public"."spaces" FOR INSERT TO "authenticated" WITH CHECK (((( SELECT "auth"."uid"() AS "uid") = "submitter_id") AND ("status" = 'pending_review'::"text")));



ALTER TABLE "public"."spaces_member_affiliations" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "spaces_member_affiliations_delete_own" ON "public"."spaces_member_affiliations" FOR DELETE TO "authenticated" USING (("user_id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "spaces_member_affiliations_select_authenticated" ON "public"."spaces_member_affiliations" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "spaces_member_affiliations_select_curator" ON "public"."spaces_member_affiliations" FOR SELECT TO "authenticated" USING ("private"."has_role"('curator'::"public"."app_role"));



CREATE POLICY "spaces_member_affiliations_select_own" ON "public"."spaces_member_affiliations" FOR SELECT TO "authenticated" USING (("user_id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "spaces_member_affiliations_update_own" ON "public"."spaces_member_affiliations" FOR UPDATE TO "authenticated" USING (("user_id" = ( SELECT "auth"."uid"() AS "uid"))) WITH CHECK ((("user_id" = ( SELECT "auth"."uid"() AS "uid")) AND ("visibility" = 'private'::"text")));



ALTER TABLE "public"."spaces_photos" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "spaces_photos_delete_editable" ON "public"."spaces_photos" FOR DELETE TO "authenticated" USING (((("submitter_id" = ( SELECT "auth"."uid"() AS "uid")) AND ( SELECT "private"."directory_entry_exists_for_photo"("spaces_photos"."space_id", ( SELECT "auth"."uid"() AS "uid")) AS "directory_entry_exists_for_photo")) OR (( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role") AND ( SELECT "private"."can_update_directory_entry_logo"("spaces_photos"."space_id") AS "can_update_directory_entry_logo"))));



CREATE POLICY "spaces_photos_insert_editable" ON "public"."spaces_photos" FOR INSERT TO "authenticated" WITH CHECK ((("submitter_id" = ( SELECT "auth"."uid"() AS "uid")) AND (( SELECT "private"."directory_entry_exists_for_photo"("spaces_photos"."space_id", ( SELECT "auth"."uid"() AS "uid")) AS "directory_entry_exists_for_photo") OR (( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role") AND ( SELECT "private"."can_update_directory_entry_logo"("spaces_photos"."space_id") AS "can_update_directory_entry_logo")))));



CREATE POLICY "spaces_photos_select_own_or_curator" ON "public"."spaces_photos" FOR SELECT TO "authenticated" USING (((( SELECT "auth"."uid"() AS "uid") = "submitter_id") OR ( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role")));



ALTER TABLE "public"."spaces_saved" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "spaces_saved_delete_own" ON "public"."spaces_saved" FOR DELETE TO "authenticated" USING (("user_id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "spaces_saved_insert_own" ON "public"."spaces_saved" FOR INSERT TO "authenticated" WITH CHECK ((("user_id" = ( SELECT "auth"."uid"() AS "uid")) AND (EXISTS ( SELECT 1
   FROM "public"."spaces"
  WHERE (("spaces"."id" = "spaces_saved"."space_id") AND ("spaces"."status" = 'approved'::"text"))))));



CREATE POLICY "spaces_saved_select_own" ON "public"."spaces_saved" FOR SELECT TO "authenticated" USING (("user_id" = ( SELECT "auth"."uid"() AS "uid")));



CREATE POLICY "spaces_select_scoped" ON "public"."spaces" FOR SELECT TO "authenticated" USING (((( SELECT "auth"."uid"() AS "uid") = "submitter_id") OR (( SELECT "auth"."uid"() AS "uid") = "owner_user_id") OR ( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role")));



CREATE POLICY "spaces_update_curator" ON "public"."spaces" FOR UPDATE TO "authenticated" USING ("private"."has_role"('curator'::"public"."app_role")) WITH CHECK ("private"."has_role"('curator'::"public"."app_role"));



CREATE POLICY "spaces_update_own_pending_review" ON "public"."spaces" FOR UPDATE TO "authenticated" USING (((( SELECT "auth"."uid"() AS "uid") = "submitter_id") AND ("status" = 'pending_review'::"text"))) WITH CHECK (((( SELECT "auth"."uid"() AS "uid") = "submitter_id") AND ("status" = 'pending_review'::"text")));



ALTER TABLE "public"."team_join_requests" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "team_join_requests_insert_own" ON "public"."team_join_requests" FOR INSERT TO "authenticated" WITH CHECK ((( SELECT "auth"."uid"() AS "uid") = "user_id"));



CREATE POLICY "team_join_requests_select_own_or_admin" ON "public"."team_join_requests" FOR SELECT TO "authenticated" USING (((( SELECT "auth"."uid"() AS "uid") = "user_id") OR ( SELECT "private"."has_role"('admin'::"public"."app_role") AS "has_role")));



CREATE POLICY "team_join_requests_update_admin" ON "public"."team_join_requests" FOR UPDATE TO "authenticated" USING (( SELECT "private"."has_role"('admin'::"public"."app_role") AS "has_role")) WITH CHECK (( SELECT "private"."has_role"('admin'::"public"."app_role") AS "has_role"));



ALTER TABLE "public"."umbrella_organizations" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "umbrella_organizations_select_curator" ON "public"."umbrella_organizations" FOR SELECT TO "authenticated" USING (( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role"));



CREATE POLICY "umbrella_organizations_update_curator" ON "public"."umbrella_organizations" FOR UPDATE TO "authenticated" USING ("private"."has_role"('curator'::"public"."app_role")) WITH CHECK ("private"."has_role"('curator'::"public"."app_role"));



ALTER TABLE "public"."user_roles" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "user_roles_select_own_or_admin" ON "public"."user_roles" FOR SELECT TO "authenticated" USING (((( SELECT "auth"."uid"() AS "uid") = "user_id") OR ( SELECT "private"."has_role"('admin'::"public"."app_role") AS "has_role")));



CREATE POLICY "user_roles_update_admin_non_admin_targets" ON "public"."user_roles" FOR UPDATE TO "authenticated" USING ((( SELECT "private"."has_role"('admin'::"public"."app_role") AS "has_role") AND ("role" <> 'admin'::"public"."app_role"))) WITH CHECK ((( SELECT "private"."has_role"('admin'::"public"."app_role") AS "has_role") AND ("role" <> 'admin'::"public"."app_role")));





ALTER PUBLICATION "supabase_realtime" OWNER TO "postgres";


SET SESSION AUTHORIZATION "postgres";
RESET SESSION AUTHORIZATION;



GRANT USAGE ON SCHEMA "private" TO "authenticated";



GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";









GRANT ALL ON TYPE "public"."organization_claim_status" TO "authenticated";














































































































































































































































































REVOKE ALL ON FUNCTION "private"."admin_list_role_change_audit"("result_limit" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "private"."admin_list_role_change_audit"("result_limit" integer) TO "authenticated";



REVOKE ALL ON FUNCTION "private"."admin_list_team_join_requests"("result_limit" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "private"."admin_list_team_join_requests"("result_limit" integer) TO "authenticated";



REVOKE ALL ON FUNCTION "private"."admin_list_users"("search_query" "text", "role_filter" "public"."app_role", "result_limit" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "private"."admin_list_users"("search_query" "text", "role_filter" "public"."app_role", "result_limit" integer) TO "authenticated";



REVOKE ALL ON FUNCTION "private"."admin_set_user_role"("target_user_id" "uuid", "next_role" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "private"."admin_set_user_role"("target_user_id" "uuid", "next_role" "text") TO "authenticated";



GRANT ALL ON TABLE "public"."initiatives" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."initiatives" TO "authenticated";



GRANT ALL ON TABLE "public"."spaces" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."spaces" TO "authenticated";



GRANT ALL ON TABLE "public"."umbrella_organizations" TO "service_role";
GRANT SELECT,UPDATE ON TABLE "public"."umbrella_organizations" TO "authenticated";



GRANT ALL ON TABLE "public"."directory_entries" TO "service_role";
GRANT SELECT ON TABLE "public"."directory_entries" TO "authenticated";



REVOKE ALL ON FUNCTION "private"."approve_directory_entry"("entry_id" "uuid") FROM PUBLIC;



REVOKE ALL ON FUNCTION "private"."audit_admin_user_role_change"() FROM PUBLIC;



REVOKE ALL ON FUNCTION "private"."bump_directory_version"() FROM PUBLIC;



REVOKE ALL ON FUNCTION "private"."can_update_directory_entry_logo"("entry_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "private"."can_update_directory_entry_logo"("entry_id" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "private"."consume_anonymous_form_rate_limit"("requested_form_key" "text", "request_fingerprint" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "private"."consume_anonymous_form_rate_limit"("requested_form_key" "text", "request_fingerprint" "text") TO "anon";
GRANT ALL ON FUNCTION "private"."consume_anonymous_form_rate_limit"("requested_form_key" "text", "request_fingerprint" "text") TO "authenticated";



REVOKE ALL ON FUNCTION "private"."directory_entry_exists_for_photo"("entry_id" "uuid", "entry_submitter_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "private"."directory_entry_exists_for_photo"("entry_id" "uuid", "entry_submitter_id" "uuid") TO "authenticated";



REVOKE ALL ON FUNCTION "private"."enforce_initiative_photo_limit"() FROM PUBLIC;



REVOKE ALL ON FUNCTION "private"."enforce_org_photo_limit"() FROM PUBLIC;



REVOKE ALL ON FUNCTION "private"."enforce_retention"("run_at" timestamp with time zone) FROM PUBLIC;



REVOKE ALL ON FUNCTION "private"."enforce_space_photo_limit"() FROM PUBLIC;



REVOKE ALL ON FUNCTION "private"."enforce_submission_photo_limit"() FROM PUBLIC;



REVOKE ALL ON FUNCTION "private"."handle_new_user"() FROM PUBLIC;



REVOKE ALL ON FUNCTION "private"."has_role"("required_role" "public"."app_role") FROM PUBLIC;
GRANT ALL ON FUNCTION "private"."has_role"("required_role" "public"."app_role") TO "authenticated";
GRANT ALL ON FUNCTION "private"."has_role"("required_role" "public"."app_role") TO "anon";



REVOKE ALL ON FUNCTION "private"."immutable_unaccent"("value" "text") FROM PUBLIC;



REVOKE ALL ON FUNCTION "private"."is_public_directory_media"("object_name" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "private"."is_public_directory_media"("object_name" "text") TO "anon";
GRANT ALL ON FUNCTION "private"."is_public_directory_media"("object_name" "text") TO "authenticated";



REVOKE ALL ON FUNCTION "private"."project_public_coordinate"("coordinate" double precision, "seed" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "private"."project_public_coordinate"("coordinate" double precision, "seed" "text") TO "anon";
GRANT ALL ON FUNCTION "private"."project_public_coordinate"("coordinate" double precision, "seed" "text") TO "authenticated";



REVOKE ALL ON FUNCTION "private"."protect_owner_managed_fields"() FROM PUBLIC;



REVOKE ALL ON FUNCTION "private"."protect_religious_affiliation_fields"() FROM PUBLIC;



REVOKE ALL ON FUNCTION "private"."protect_umbrella_managed_fields"() FROM PUBLIC;



REVOKE ALL ON FUNCTION "private"."record_data_rights_request_received"() FROM PUBLIC;



REVOKE ALL ON FUNCTION "private"."record_data_rights_request_update"() FROM PUBLIC;



REVOKE ALL ON FUNCTION "private"."refresh_community_idea_counts"() FROM PUBLIC;



REVOKE ALL ON FUNCTION "private"."reject_directory_entry"("entry_id" "uuid") FROM PUBLIC;



REVOKE ALL ON FUNCTION "private"."role_rank"("role_to_rank" "public"."app_role") FROM PUBLIC;



REVOKE ALL ON FUNCTION "private"."set_directory_search_fields"() FROM PUBLIC;



REVOKE ALL ON FUNCTION "private"."set_updated_at"() FROM PUBLIC;



REVOKE ALL ON FUNCTION "public"."admin_list_role_change_audit"("result_limit" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."admin_list_role_change_audit"("result_limit" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."admin_list_role_change_audit"("result_limit" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."admin_list_team_join_requests"("result_limit" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."admin_list_team_join_requests"("result_limit" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."admin_list_team_join_requests"("result_limit" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."admin_list_users"("search_query" "text", "role_filter" "public"."app_role", "result_limit" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."admin_list_users"("search_query" "text", "role_filter" "public"."app_role", "result_limit" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."admin_list_users"("search_query" "text", "role_filter" "public"."app_role", "result_limit" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."admin_set_user_role"("target_user_id" "uuid", "next_role" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."admin_set_user_role"("target_user_id" "uuid", "next_role" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."admin_set_user_role"("target_user_id" "uuid", "next_role" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."approve_organization"("org_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."approve_organization"("org_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."approve_organization"("org_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."clear_organization_logo"("org_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."clear_organization_logo"("org_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."clear_organization_logo"("org_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."consume_anonymous_form_rate_limit"("requested_form_key" "text", "request_fingerprint" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."consume_anonymous_form_rate_limit"("requested_form_key" "text", "request_fingerprint" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."consume_anonymous_form_rate_limit"("requested_form_key" "text", "request_fingerprint" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."consume_anonymous_form_rate_limit"("requested_form_key" "text", "request_fingerprint" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."list_pending_organization_claims_for_review"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."list_pending_organization_claims_for_review"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."list_pending_organization_claims_for_review"() TO "service_role";



REVOKE ALL ON FUNCTION "public"."reject_organization"("org_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."reject_organization"("org_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."reject_organization"("org_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."relinquish_organization_ownership"("org_id" "uuid") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."relinquish_organization_ownership"("org_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."relinquish_organization_ownership"("org_id" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."review_organization_claim"("claim_id" "uuid", "decision" "text", "reviewer_note" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."review_organization_claim"("claim_id" "uuid", "decision" "text", "reviewer_note" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."review_organization_claim"("claim_id" "uuid", "decision" "text", "reviewer_note" "text") TO "service_role";



REVOKE ALL ON FUNCTION "public"."search_directory"("tsq" "text", "raw" "text", "max_results" integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."search_directory"("tsq" "text", "raw" "text", "max_results" integer) TO "service_role";



REVOKE ALL ON FUNCTION "public"."set_organization_logo"("org_id" "uuid", "_logo_object_path" "text", "_logo_original_name" "text", "_logo_mime_type" "text", "_logo_byte_size" bigint) FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."set_organization_logo"("org_id" "uuid", "_logo_object_path" "text", "_logo_original_name" "text", "_logo_mime_type" "text", "_logo_byte_size" bigint) TO "authenticated";
GRANT ALL ON FUNCTION "public"."set_organization_logo"("org_id" "uuid", "_logo_object_path" "text", "_logo_original_name" "text", "_logo_mime_type" "text", "_logo_byte_size" bigint) TO "service_role";












SET SESSION AUTHORIZATION "postgres";
RESET SESSION AUTHORIZATION;



SET SESSION AUTHORIZATION "postgres";
RESET SESSION AUTHORIZATION;









GRANT ALL ON TABLE "public"."community_idea_members" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."community_idea_members" TO "authenticated";



GRANT ALL ON TABLE "public"."community_idea_replies" TO "service_role";
GRANT SELECT ON TABLE "public"."community_idea_replies" TO "anon";
GRANT SELECT,INSERT,UPDATE ON TABLE "public"."community_idea_replies" TO "authenticated";



GRANT ALL ON TABLE "public"."community_idea_reports" TO "service_role";
GRANT SELECT,INSERT,UPDATE ON TABLE "public"."community_idea_reports" TO "authenticated";



GRANT ALL ON TABLE "public"."community_idea_updates" TO "service_role";
GRANT SELECT ON TABLE "public"."community_idea_updates" TO "anon";
GRANT SELECT,INSERT,UPDATE ON TABLE "public"."community_idea_updates" TO "authenticated";



GRANT ALL ON TABLE "public"."community_ideas" TO "service_role";
GRANT SELECT ON TABLE "public"."community_ideas" TO "anon";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."community_ideas" TO "authenticated";



GRANT ALL ON TABLE "public"."content_moderation_decisions" TO "service_role";
GRANT SELECT,INSERT ON TABLE "public"."content_moderation_decisions" TO "authenticated";



GRANT ALL ON TABLE "public"."data_rights_request_events" TO "service_role";
GRANT SELECT,INSERT ON TABLE "public"."data_rights_request_events" TO "authenticated";



GRANT ALL ON TABLE "public"."data_rights_requests" TO "service_role";
GRANT INSERT ON TABLE "public"."data_rights_requests" TO "anon";
GRANT SELECT,INSERT,UPDATE ON TABLE "public"."data_rights_requests" TO "authenticated";



GRANT ALL ON TABLE "public"."directory_meta" TO "service_role";
GRANT SELECT ON TABLE "public"."directory_meta" TO "anon";
GRANT SELECT ON TABLE "public"."directory_meta" TO "authenticated";



GRANT ALL ON TABLE "public"."initiatives_claims" TO "service_role";
GRANT SELECT,INSERT ON TABLE "public"."initiatives_claims" TO "authenticated";



GRANT ALL ON TABLE "public"."initiatives_member_affiliations" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."initiatives_member_affiliations" TO "authenticated";



GRANT ALL ON TABLE "public"."initiatives_photos" TO "service_role";
GRANT SELECT,INSERT,DELETE ON TABLE "public"."initiatives_photos" TO "authenticated";



GRANT ALL ON TABLE "public"."initiatives_saved" TO "service_role";
GRANT SELECT,INSERT,DELETE ON TABLE "public"."initiatives_saved" TO "authenticated";



GRANT ALL ON TABLE "public"."legal_notice_events" TO "service_role";
GRANT SELECT,INSERT ON TABLE "public"."legal_notice_events" TO "authenticated";



GRANT ALL ON TABLE "public"."legal_notices" TO "service_role";
GRANT INSERT ON TABLE "public"."legal_notices" TO "anon";
GRANT SELECT,INSERT,UPDATE ON TABLE "public"."legal_notices" TO "authenticated";



GRANT ALL ON TABLE "public"."location_taxonomy" TO "service_role";
GRANT SELECT ON TABLE "public"."location_taxonomy" TO "anon";
GRANT SELECT ON TABLE "public"."location_taxonomy" TO "authenticated";



GRANT ALL ON TABLE "public"."media_rights_attestations" TO "service_role";
GRANT SELECT,INSERT ON TABLE "public"."media_rights_attestations" TO "authenticated";



GRANT ALL ON TABLE "public"."profiles" TO "service_role";
GRANT SELECT ON TABLE "public"."profiles" TO "authenticated";



GRANT UPDATE("display_name") ON TABLE "public"."profiles" TO "authenticated";



GRANT UPDATE("avatar_url") ON TABLE "public"."profiles" TO "authenticated";



GRANT UPDATE("locale") ON TABLE "public"."profiles" TO "authenticated";



GRANT ALL ON TABLE "public"."public_directory_entries" TO "anon";
GRANT ALL ON TABLE "public"."public_directory_entries" TO "authenticated";
GRANT ALL ON TABLE "public"."public_directory_entries" TO "service_role";



GRANT ALL ON TABLE "public"."role_change_audit" TO "service_role";
GRANT SELECT ON TABLE "public"."role_change_audit" TO "authenticated";



GRANT ALL ON TABLE "public"."spaces_claims" TO "service_role";
GRANT SELECT,INSERT ON TABLE "public"."spaces_claims" TO "authenticated";



GRANT ALL ON TABLE "public"."spaces_member_affiliations" TO "service_role";
GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE "public"."spaces_member_affiliations" TO "authenticated";



GRANT ALL ON TABLE "public"."spaces_photos" TO "service_role";
GRANT SELECT,INSERT,DELETE ON TABLE "public"."spaces_photos" TO "authenticated";



GRANT ALL ON TABLE "public"."spaces_saved" TO "service_role";
GRANT SELECT,INSERT,DELETE ON TABLE "public"."spaces_saved" TO "authenticated";



GRANT ALL ON TABLE "public"."team_join_requests" TO "service_role";
GRANT SELECT,INSERT ON TABLE "public"."team_join_requests" TO "authenticated";



GRANT UPDATE("status") ON TABLE "public"."team_join_requests" TO "authenticated";



GRANT ALL ON TABLE "public"."user_roles" TO "service_role";



GRANT SELECT("user_id") ON TABLE "public"."user_roles" TO "authenticated";



GRANT SELECT("role"),UPDATE("role") ON TABLE "public"."user_roles" TO "authenticated";



GRANT SELECT("created_at") ON TABLE "public"."user_roles" TO "authenticated";



GRANT SELECT("updated_at") ON TABLE "public"."user_roles" TO "authenticated";









ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";

































-- Objects in Supabase-managed schemas (not included by supabase db dump) ----

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('submission-photos', 'submission-photos', false, 10485760, '{image/jpeg,image/png,image/webp}')
on conflict (id) do nothing;

drop policy if exists "directory_media_objects_delete_editable" on storage.objects;
create policy "directory_media_objects_delete_editable"
on storage.objects
for delete
to authenticated
using (
  (bucket_id = 'submission-photos'::text)
  and (
    (
      (owner_id = (select (auth.uid())::text as uid))
      and (select private.directory_entry_exists_for_photo(((storage.foldername(objects.name))[2])::uuid, (select auth.uid() as uid)))
    )
    or (
      (select private.has_role('curator'::public.app_role))
      and (select private.can_update_directory_entry_logo(((storage.foldername(objects.name))[2])::uuid))
    )
  )
);

drop policy if exists "directory_media_objects_insert_editable" on storage.objects;
create policy "directory_media_objects_insert_editable"
on storage.objects
for insert
to authenticated
with check (
  (bucket_id = 'submission-photos'::text)
  and ((storage.foldername(name))[1] = (select (auth.uid())::text as uid))
  and (
    (select private.directory_entry_exists_for_photo(((storage.foldername(objects.name))[2])::uuid, (select auth.uid() as uid)))
    or (
      (select private.has_role('curator'::public.app_role))
      and (select private.can_update_directory_entry_logo(((storage.foldername(objects.name))[2])::uuid))
    )
  )
);

drop policy if exists "directory_media_objects_select_approved" on storage.objects;
create policy "directory_media_objects_select_approved"
on storage.objects
for select
to anon, authenticated
using (
  (bucket_id = 'submission-photos'::text)
  and (select private.is_public_directory_media(objects.name))
);

drop policy if exists "org_photo_objects_select_own_or_curator" on storage.objects;
create policy "org_photo_objects_select_own_or_curator"
on storage.objects
for select
to authenticated
using (
  (bucket_id = 'submission-photos'::text)
  and (
    (owner_id = (select (auth.uid())::text as uid))
    or (select private.has_role('curator'::public.app_role))
  )
);

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function private.handle_new_user();

select cron.schedule('kintrae-retention-daily', '17 3 * * *', 'select private.enforce_retention();');


-- Reference data (schema-only dumps omit rows inserted by earlier migrations) --

insert into public.directory_meta (id) values (true) on conflict (id) do nothing;

insert into public.location_taxonomy (id, region_key, region_label, city, city_label, neighborhood, city_center_latitude, city_center_longitude, city_default_zoom, is_active, created_at, updated_at) values
('23898f47-bb02-40f0-a973-50b3b3170072', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Lisbon', 'Lisbon', 'Centro Histórico', '38.7223', '-9.1393', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('df98a1a5-dacf-4ff5-81a9-23438512a6f0', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Lisbon', 'Lisbon', 'Centro / Avenidas', '38.7223', '-9.1393', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('aff0889a-01d7-4939-8857-836a73ca708a', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Lisbon', 'Lisbon', 'Arroios / Anjos', '38.7223', '-9.1393', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('c73842d5-6380-454a-83ab-224314f0aaf2', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Lisbon', 'Lisbon', 'Alvalade / Areeiro', '38.7223', '-9.1393', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('8e6bdd36-58f4-47de-9504-b82f1e2e5a7d', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Lisbon', 'Lisbon', 'Estrela / Campo de Ourique', '38.7223', '-9.1393', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('2f497905-8654-41bf-b8fa-16dbc663f125', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Lisbon', 'Lisbon', 'Alcântara / Belém / Ajuda', '38.7223', '-9.1393', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('0f8b79a4-1c74-41d9-8d5b-07c8618ce915', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Lisbon', 'Lisbon', 'Benfica / Carnide / Telheiras', '38.7223', '-9.1393', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('2bd29dda-6996-44a7-b3cc-3541ab29fb43', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Lisbon', 'Lisbon', 'Lumiar / Santa Clara', '38.7223', '-9.1393', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('22b6bd61-98af-4bf4-b807-e18d1d7ef135', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Lisbon', 'Lisbon', 'Olivais / Parque das Nações', '38.7223', '-9.1393', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('5cf23947-0ebb-4f3d-a37e-5a648fde1de3', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Lisbon', 'Lisbon', 'Marvila / Beato / Penha de França', '38.7223', '-9.1393', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('704cabb1-e0b9-4119-9c83-7818f193db4c', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Alcochete', 'Alcochete', 'Alcochete / Samouco / São Francisco', '38.7553', '-8.9607', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('bfc1c947-8e11-446e-a8f0-22ff9b0a7b13', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Almada', 'Almada', 'Almada / Cova da Piedade / Pragal / Cacilhas', '38.6766', '-9.1569', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('4a52fb1b-d509-4e72-a794-46e66856e3ae', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Almada', 'Almada', 'Caparica / Trafaria', '38.6766', '-9.1569', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('0ea88498-84d3-4c17-967c-ac6296e39997', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Almada', 'Almada', 'Charneca da Caparica / Sobreda', '38.6766', '-9.1569', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('8250c1bf-ba07-48d8-8432-176a85526e9b', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Almada', 'Almada', 'Costa da Caparica', '38.6766', '-9.1569', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('9ab5429b-e646-4252-a464-82146f3a7104', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Almada', 'Almada', 'Laranjeiro / Feijó', '38.6766', '-9.1569', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('a3014ffc-8f17-4224-8642-f650824e2b55', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Amadora', 'Amadora', 'Águas Livres', '38.7578', '-9.2308', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('d9aaf27b-c8c5-4d15-bcc7-bc0644dfb4bd', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Amadora', 'Amadora', 'Alfragide / Venteira', '38.7578', '-9.2308', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('4e7628dc-d1ec-4880-bb0d-013b4cb4fd78', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Amadora', 'Amadora', 'Encosta do Sol', '38.7578', '-9.2308', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('2fcacc89-7c14-4af6-8039-5c58385fffce', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Amadora', 'Amadora', 'Falagueira / Venda Nova', '38.7578', '-9.2308', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('4285e150-994c-45ba-8b9a-49cd728e1f14', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Amadora', 'Amadora', 'Mina de Água', '38.7578', '-9.2308', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('340f5cc4-9b96-45ca-86b3-0c1a0afe43b6', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Barreiro', 'Barreiro', 'Alto do Seixalinho / Santo André / Verderena', '38.6631', '-9.0724', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('cb350d1b-e7ee-453c-9609-f73b70fad7e0', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Barreiro', 'Barreiro', 'Barreiro / Lavradio', '38.6631', '-9.0724', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('94b1877e-29c3-4332-99a1-b74fdfa062ee', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Barreiro', 'Barreiro', 'Santo António da Charneca / Palhais / Coina', '38.6631', '-9.0724', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('be7ec7df-5d3b-4bb0-addc-158f199b60ca', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Cascais', 'Cascais', 'Alcabideche', '38.6979', '-9.4215', '11', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('257326f8-c6da-4943-b5f8-6b1416b30aa5', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Cascais', 'Cascais', 'Carcavelos / Parede', '38.6979', '-9.4215', '11', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('6f88e140-e096-433c-a832-88395a8e0115', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Cascais', 'Cascais', 'Cascais / Estoril', '38.6979', '-9.4215', '11', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('62ccfb8f-00be-4dcb-963f-8558a22b03b9', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Cascais', 'Cascais', 'São Domingos de Rana', '38.6979', '-9.4215', '11', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('442fc71c-1357-4575-93a5-30ef40bffccb', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Loures', 'Loures', 'Bucelas / Fanhões / Lousa', '38.8309', '-9.1681', '11', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('ad11ef94-4475-4bc2-9958-b02ed3e16181', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Loures', 'Loures', 'Camarate / Unhos / Apelação', '38.8309', '-9.1681', '11', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('d61815e8-a635-447a-a2ae-2777dd1f08ac', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Loures', 'Loures', 'Loures', '38.8309', '-9.1681', '11', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('62e769f7-c6f9-4abf-81ef-5e46bd9549a4', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Loures', 'Loures', 'Moscavide / Portela', '38.8309', '-9.1681', '11', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('5ddbf2ee-3f33-4af0-bf83-d7d0766f32cb', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Loures', 'Loures', 'Sacavém / Prior Velho', '38.8309', '-9.1681', '11', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('5e4a300e-856f-4b45-8dbe-a065395b5084', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Loures', 'Loures', 'Santa Iria de Azóia / São João da Talha / Bobadela', '38.8309', '-9.1681', '11', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('e27dbeba-19f3-4af0-97ab-b25e91a5ab8c', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Loures', 'Loures', 'Santo Antão do Tojal / São Julião do Tojal', '38.8309', '-9.1681', '11', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('cfcd13ef-0686-433b-9824-b8df26a74e6b', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Loures', 'Loures', 'Santo António dos Cavaleiros / Frielas', '38.8309', '-9.1681', '11', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('0c69e2f7-200b-4adc-a542-ab1f49821544', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Mafra', 'Mafra', 'Ericeira / Carvoeira / Santo Isidoro', '38.9379', '-9.3276', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('d82095e3-c1a5-4878-a910-d47b3642effb', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Mafra', 'Mafra', 'Mafra / Igreja Nova / Cheleiros', '38.9379', '-9.3276', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('f8f90356-357b-44fa-935a-3ebc90fe3a55', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Mafra', 'Mafra', 'Malveira / Milharado / São Miguel de Alcainça', '38.9379', '-9.3276', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('2f1385e7-9b20-47b5-94a7-cdd0e931ac51', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Mafra', 'Mafra', 'Venda do Pinheiro / Santo Estêvão das Galés', '38.9379', '-9.3276', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('120b103d-f770-4033-af6f-eea1b285d04f', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Mafra', 'Mafra', 'Enxara do Bispo / Gradil / Vila Franca do Rosário / Azueira / Sobral da Abelheira / Encarnação', '38.9379', '-9.3276', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('2d9eaa72-afb8-442d-af93-afb70d0dc2fa', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Moita', 'Moita', 'Alhos Vedros', '38.6508', '-8.9904', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('ded3112f-36e6-428b-8e34-cb12449722c2', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Moita', 'Moita', 'Baixa da Banheira / Vale da Amoreira', '38.6508', '-8.9904', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('a21f4c0c-35df-429c-b004-59fd7e800c3e', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Moita', 'Moita', 'Moita / Gaio-Rosário / Sarilhos Pequenos', '38.6508', '-8.9904', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('7cc28d1e-c40c-4178-8803-8f9508f55975', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Montijo', 'Montijo', 'Montijo / Afonsoeiro', '38.7053', '-8.9739', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('7dc91e33-bb68-49bd-8b7d-9f4a47623a66', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Montijo', 'Montijo', 'Atalaia / Alto Estanqueiro-Jardia / Canha / Pegões / Sarilhos Grandes', '38.7053', '-8.9739', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('7cf7909e-cfba-44e5-8077-efe6b72a6888', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Odivelas', 'Odivelas', 'Odivelas', '38.7926', '-9.1838', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('afd7c009-7d3c-46be-83e2-2fe03d6c38fd', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Odivelas', 'Odivelas', 'Pontinha / Famões', '38.7926', '-9.1838', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('60f16ebc-aadf-483c-95bd-6e0224e12cc2', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Odivelas', 'Odivelas', 'Póvoa de Santo Adrião / Olival Basto', '38.7926', '-9.1838', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('66bed529-6bc2-48e8-95b2-766424ee9c7e', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Odivelas', 'Odivelas', 'Ramada / Caneças', '38.7926', '-9.1838', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('bbb48f3f-a1ab-4d6d-8601-5814dae49d2d', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Oeiras', 'Oeiras', 'Algés / Linda-a-Velha / Cruz Quebrada-Dafundo', '38.6971', '-9.3015', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('c09d2281-5086-4af8-adc3-3fc8e866c3b7', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Oeiras', 'Oeiras', 'Barcarena / Porto Salvo', '38.6971', '-9.3015', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('31bd91a4-9536-4ffb-b387-728da0b2c0d4', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Oeiras', 'Oeiras', 'Carnaxide / Queijas', '38.6971', '-9.3015', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('1d70ca2d-77d9-4d63-8682-34fadb22f0ed', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Oeiras', 'Oeiras', 'Oeiras / Paço de Arcos / Caxias', '38.6971', '-9.3015', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('b275a43b-fe06-4dd8-8891-08e792be76f4', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Palmela', 'Palmela', 'Palmela / Poceirão / Marateca', '38.569', '-8.9013', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('2abfc9b5-e36c-448e-8abe-5ca9fbe070d3', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Palmela', 'Palmela', 'Pinhal Novo', '38.569', '-8.9013', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('b100b93d-160d-4ab8-bfdc-0d662d4f6677', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Palmela', 'Palmela', 'Quinta do Anjo', '38.569', '-8.9013', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('9e04d469-00eb-46ad-bf47-9f2debd0df28', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Seixal', 'Seixal', 'Amora', '38.6401', '-9.1015', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('02d16534-2e67-4d48-b609-749cc92a9a65', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Seixal', 'Seixal', 'Corroios', '38.6401', '-9.1015', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('4202722c-2a57-471f-8d20-4e4e34e3df58', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Seixal', 'Seixal', 'Fernão Ferro', '38.6401', '-9.1015', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('1f6ee069-9c19-4a77-a87a-345b8a857e52', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Seixal', 'Seixal', 'Seixal / Arrentela / Aldeia de Paio Pires', '38.6401', '-9.1015', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('f8b9ab2a-0cb0-44cd-8722-09a61575cecf', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sesimbra', 'Sesimbra', 'Castelo / Santiago', '38.4445', '-9.1015', '11', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('fd51b8c7-c521-4416-bbe7-23d177eeef2f', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sesimbra', 'Sesimbra', 'Quinta do Conde', '38.4445', '-9.1015', '11', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('ae041497-a382-4847-8f8c-665c8a485de4', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Setúbal', 'Setúbal', 'Azeitão', '38.5244', '-8.8901', '11', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('dd1bb606-42df-4138-bb93-87f0ec8879cb', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Setúbal', 'Setúbal', 'Gâmbia / Pontes / Alto da Guerra / Sado', '38.5244', '-8.8901', '11', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('9c24c94f-c389-4e62-b624-96c08c7abf1e', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Setúbal', 'Setúbal', 'Setúbal Central', '38.5244', '-8.8901', '11', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('2df9f466-9f9a-4663-a4b2-5a2865dc341f', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Setúbal', 'Setúbal', 'Setúbal Nascente', '38.5244', '-8.8901', '11', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('afd940d7-ebdf-44b9-bfa2-718d77c68dcd', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sintra', 'Sintra', 'Agualva / Mira-Sintra', '38.8029', '-9.3817', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('dd98df18-5ecc-4518-a024-17e07808de1d', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sintra', 'Sintra', 'Algueirão-Mem Martins', '38.8029', '-9.3817', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('9fef2b20-57a3-4d34-8a54-dc4521233d48', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sintra', 'Sintra', 'Almargem do Bispo / Pero Pinheiro / Montelavar', '38.8029', '-9.3817', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('99c70d06-83e0-44f1-ba9c-54decede90c7', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sintra', 'Sintra', 'Cacém / São Marcos', '38.8029', '-9.3817', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('743d8952-c899-49a6-a7bd-afc784445d9b', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sintra', 'Sintra', 'Casal de Cambra', '38.8029', '-9.3817', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('0e1de5f6-6a8b-42c2-8556-5388567b58b5', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sintra', 'Sintra', 'Colares / São João das Lampas / Terrugem', '38.8029', '-9.3817', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('f33b78f2-62a8-42b8-b56d-3bd59b0011fb', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sintra', 'Sintra', 'Massamá / Monte Abraão', '38.8029', '-9.3817', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('406538cb-924a-40ba-b927-2b2941a4b686', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sintra', 'Sintra', 'Queluz / Belas', '38.8029', '-9.3817', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('b1dd7273-3eff-4e2e-8dca-611c83d75bbd', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sintra', 'Sintra', 'Rio de Mouro', '38.8029', '-9.3817', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('755bd6ab-fc51-4d03-9170-431d103ef098', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sintra', 'Sintra', 'Sintra', '38.8029', '-9.3817', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('57e2ad77-73f0-4c0f-a2c1-8b8a836f17cd', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Vila Franca de Xira', 'Vila Franca de Xira', 'Alhandra / São João dos Montes / Calhandriz', '38.9553', '-8.9897', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('0a05826d-0f83-4060-9bbf-0da43053b655', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Vila Franca de Xira', 'Vila Franca de Xira', 'Alverca do Ribatejo / Sobralinho', '38.9553', '-8.9897', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('7d18f989-004f-47d1-a36c-9bbdcafe0f71', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Vila Franca de Xira', 'Vila Franca de Xira', 'Póvoa de Santa Iria / Forte da Casa', '38.9553', '-8.9897', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('cd4a09b2-5a8a-418a-a077-964ddae9e44d', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Vila Franca de Xira', 'Vila Franca de Xira', 'Vialonga', '38.9553', '-8.9897', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('bb5b8320-394c-4fc5-a77e-6de4ce49ecbf', 'lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Vila Franca de Xira', 'Vila Franca de Xira', 'Vila Franca de Xira / Castanheira do Ribatejo / Cachoeiras', '38.9553', '-8.9897', '10', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('6b933f00-d0d8-47e5-8911-d3cc04a8fc7e', 'coimbra-region', 'Coimbra', 'Coimbra', 'Coimbra', 'Baixa / Centro Histórico', '40.2056', '-8.4289', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('f83c3078-fcf0-4675-86ea-4cf4a7be9631', 'coimbra-region', 'Coimbra', 'Coimbra', 'Coimbra', 'Alta / Universidade', '40.2056', '-8.4289', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('0e8f03cc-30d8-44db-8025-f4454ce07753', 'coimbra-region', 'Coimbra', 'Coimbra', 'Coimbra', 'Celas / Solum / Norton de Matos', '40.2056', '-8.4289', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('47b5413a-b5a8-495a-8524-3056edffbb7c', 'coimbra-region', 'Coimbra', 'Coimbra', 'Coimbra', 'Olivais / Tovim / Portela', '40.2056', '-8.4289', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('da26db7e-0bcd-4fa9-b187-dc0ed8d2c2e0', 'coimbra-region', 'Coimbra', 'Coimbra', 'Coimbra', 'Santa Clara / Margem Sul', '40.2056', '-8.4289', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('8f46c1d5-7a1c-4bd9-89e7-7c87e83cfbb2', 'coimbra-region', 'Coimbra', 'Coimbra', 'Coimbra', 'São Martinho / Ribeira de Frades', '40.2056', '-8.4289', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('e637c725-8ede-4ecc-b7b4-7b214184bdc1', 'coimbra-region', 'Coimbra', 'Coimbra', 'Coimbra', 'Eiras / Pedrulha / São Paulo de Frades', '40.2056', '-8.4289', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('e5dd361b-9a90-41d7-9835-96abf3f3c289', 'coimbra-region', 'Coimbra', 'Coimbra', 'Coimbra', 'Taveiro / Cernache / Sudoeste', '40.2056', '-8.4289', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('a90c92bc-fbb2-4ebf-8bfc-fea08042a2e7', 'coimbra-region', 'Coimbra', 'Coimbra', 'Coimbra', 'Ceira', '40.2056', '-8.4289', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('c7994a6b-5ffd-466d-a23b-cf8001b8a510', 'coimbra-region', 'Coimbra', 'Coimbra', 'Coimbra', 'Mondego Este', '40.2056', '-8.4289', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00'),
('f2ed48e0-424f-4f77-8b32-7cfa4f4f2bed', 'coimbra-region', 'Coimbra', 'Coimbra', 'Coimbra', 'Norte Rural de Coimbra', '40.2056', '-8.4289', '12', 'true', '2026-08-02 22:10:31.05334+00', '2026-08-02 23:11:49.117677+00')
on conflict (id) do nothing;
