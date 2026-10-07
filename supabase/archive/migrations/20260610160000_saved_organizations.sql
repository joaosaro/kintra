-- =============================================================
-- Saved organizations
-- =============================================================

create table public.saved_organizations (
  user_id uuid not null references auth.users(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  saved_at timestamptz not null default now(),
  primary key (user_id, organization_id)
);

alter table public.saved_organizations enable row level security;

create policy "saved_organizations_select_own"
on public.saved_organizations
for select
to authenticated
using (user_id = auth.uid());

create policy "saved_organizations_insert_own"
on public.saved_organizations
for insert
to authenticated
with check (user_id = auth.uid());

create policy "saved_organizations_delete_own"
on public.saved_organizations
for delete
to authenticated
using (user_id = auth.uid());
