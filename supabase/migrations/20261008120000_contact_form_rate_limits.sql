-- Rate limits for the About page contact forms. Per-sender keys fingerprint a
-- network address (anonymous team contact) or a user id (support); the
-- *_global keys share one fingerprint and cap total email volume per hour so a
-- distributed flood cannot drain the email quota. Windows stay hourly because
-- private.enforce_retention removes windows older than two hours.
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
    when 'team_contact' then 3
    when 'team_contact_global' then 20
    when 'support' then 5
    when 'support_global' then 30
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
