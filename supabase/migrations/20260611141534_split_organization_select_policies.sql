drop policy if exists "organizations_select_approved_or_own"
  on public.organizations;

create policy "organizations_select_approved"
on public.organizations
for select
to anon
using (status = 'approved');

create policy "organizations_select_approved_or_own"
on public.organizations
for select
to authenticated
using (
  status = 'approved'
  or (select auth.uid()) = submitter_id
  or (select private.has_role('curator'::public.app_role))
);
