create or replace function private.consume_anonymous_form_rate_limit(
  requested_form_key text,
  request_fingerprint text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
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
$$;

revoke all on function private.consume_anonymous_form_rate_limit(text, text) from public;
grant execute on function private.consume_anonymous_form_rate_limit(text, text) to anon, authenticated;

create or replace function public.consume_anonymous_form_rate_limit(
  requested_form_key text,
  request_fingerprint text
)
returns boolean
language sql
security invoker
set search_path = ''
as $$
  select private.consume_anonymous_form_rate_limit(requested_form_key, request_fingerprint);
$$;

revoke all on function public.consume_anonymous_form_rate_limit(text, text) from public;
grant execute on function public.consume_anonymous_form_rate_limit(text, text) to anon, authenticated;
