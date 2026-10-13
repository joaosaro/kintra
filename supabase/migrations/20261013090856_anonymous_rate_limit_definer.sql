-- The public rate-limit wrapper ran as the caller, so anonymous callers (the
-- Join the team contact form, and logged-out legal notice and data rights
-- requests) failed with "permission denied for schema private": anon has no
-- USAGE on private. Run the wrapper as its owner instead of widening anon's
-- access to the private schema.
CREATE OR REPLACE FUNCTION "public"."consume_anonymous_form_rate_limit"("requested_form_key" "text", "request_fingerprint" "text") RETURNS boolean
    LANGUAGE "sql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
  select private.consume_anonymous_form_rate_limit(requested_form_key, request_fingerprint);
$$;
