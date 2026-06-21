-- Repair environments where ownership schema changes were recorded without the
-- organization ownership columns reaching the database.
alter table public.organizations
  add column if not exists owner_user_id uuid references auth.users (id) on delete set null,
  add column if not exists ownership_updated_at timestamptz;

create index if not exists organizations_owner_user_id_idx
on public.organizations (owner_user_id)
where owner_user_id is not null;

drop policy if exists "organizations_select_privileged" on public.organizations;

create policy "organizations_select_privileged"
on public.organizations
for select
to authenticated
using (
  (select private.has_role('curator'::public.app_role))
  or (select private.has_role('admin'::public.app_role))
);

-- Curators and admins can edit every organization in the active moderation
-- lifecycle. has_role uses role rank, but both checks are explicit here so the
-- authorization contract remains clear if that implementation changes.
drop policy if exists "organizations_update_curator" on public.organizations;
drop policy if exists "organizations_update_privileged" on public.organizations;

create policy "organizations_update_privileged"
on public.organizations
for update
to authenticated
using (
  status in ('pending_review', 'approved')
  and (
    (select private.has_role('curator'::public.app_role))
    or (select private.has_role('admin'::public.app_role))
  )
)
with check (
  status in ('pending_review', 'approved')
  and (
    (select private.has_role('curator'::public.app_role))
    or (select private.has_role('admin'::public.app_role))
  )
);

grant update (
  slug,
  acronym,
  name,
  description,
  description_pt,
  description_en,
  short_description_pt,
  short_description_en,
  entrance_criteria,
  entrance_criteria_pt,
  entrance_criteria_en,
  primary_category,
  categories,
  city,
  neighborhood,
  address,
  website_url,
  latitude,
  longitude,
  location_visibility,
  organization_legal_form,
  organization_type,
  contact_email,
  submitter_relationship,
  source_url,
  supporting_note,
  public_position_status,
  public_position_text,
  public_position_text_pt,
  public_position_text_en
) on table public.organizations to authenticated;
