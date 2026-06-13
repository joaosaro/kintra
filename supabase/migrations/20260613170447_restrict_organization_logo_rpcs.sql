-- Supabase grants function execution to API roles through default privileges.
-- Restrict these security-definer RPCs to signed-in users explicitly.
revoke all on function public.set_organization_logo(uuid, text, text, text, bigint) from anon;
revoke all on function public.clear_organization_logo(uuid) from anon;
