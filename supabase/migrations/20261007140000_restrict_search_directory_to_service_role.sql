-- Restrict search_directory to the server (docs/tech-specs/discovery-search-scaling-prd.md).
--
-- Discovery search is served through the app's CDN-cached API routes, which
-- call this RPC with the service role. Exposing it to anon and authenticated
-- would let clients call /rest/v1/rpc/search_directory directly, bypassing the
-- cache and spending free-tier database egress and CPU. It also clears the
-- security_definer_function_executable advisor warnings.

revoke execute on function public.search_directory(text, text, integer) from anon, authenticated;
grant execute on function public.search_directory(text, text, integer) to service_role;
