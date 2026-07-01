grant insert (
  id,
  status,
  slug,
  name,
  short_description,
  description,
  entrance_criteria,
  primary_category,
  categories,
  city,
  address,
  neighborhood,
  location_visibility,
  latitude,
  longitude,
  organization_legal_form,
  organization_type,
  contact_email,
  website_url,
  submitter_relationship,
  source_url,
  supporting_note,
  submitted_at,
  submitter_id
) on table public.organizations to anon;

drop policy if exists "organizations_insert_anonymous_pending_review" on public.organizations;
create policy "organizations_insert_anonymous_pending_review"
on public.organizations
for insert
to anon
with check (
  submitter_id is null
  and status = 'pending_review'
  and submitted_at is not null
);
