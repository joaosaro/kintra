-- Anonymous users must be able to evaluate role-aware public read policies.
-- `private.has_role(...)` is security definer and returns false for anon users,
-- but they still need EXECUTE permission when public views and RLS policies
-- reference it during discovery/profile reads.

grant execute on function private.has_role(public.app_role) to anon;
