create type public.submission_status as enum (
  'draft',
  'pending_review',
  'approved',
  'rejected',
  'archived'
);

create type public.location_visibility as enum (
  'exact',
  'approximate',
  'neighborhood_only'
);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  submitter_id uuid not null references auth.users (id) on delete cascade,
  status public.submission_status not null default 'draft',
  name text not null default '',
  description text not null default '',
  category text,
  address text not null default '',
  neighborhood text not null default '',
  location_visibility public.location_visibility,
  latitude double precision,
  longitude double precision,
  contact_email text not null default '',
  website_url text not null default '',
  submitter_relationship text not null default '',
  source_url text,
  supporting_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  submitted_at timestamptz,
  constraint submissions_category_check check (
    category is null
    or category in (
      'food',
      'culture',
      'environment',
      'housing',
      'education',
      'mobility',
      'health',
      'other'
    )
  ),
  constraint submissions_latitude_check check (
    latitude is null or latitude between -90 and 90
  ),
  constraint submissions_longitude_check check (
    longitude is null or longitude between -180 and 180
  )
);

create index submissions_submitter_updated_idx
on public.submissions (submitter_id, updated_at desc);

create table public.submission_photos (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions (id) on delete cascade,
  submitter_id uuid not null references auth.users (id) on delete cascade,
  object_path text not null unique,
  original_name text not null,
  mime_type text not null,
  byte_size bigint not null check (byte_size > 0 and byte_size <= 10485760),
  sort_order smallint not null check (sort_order between 0 and 2),
  created_at timestamptz not null default now(),
  unique (submission_id, sort_order)
);

create index submission_photos_submission_idx
on public.submission_photos (submission_id, sort_order);

create trigger submissions_set_updated_at
before update on public.submissions
for each row execute function private.set_updated_at();

create or replace function private.enforce_submission_photo_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (
    select count(*)
    from public.submission_photos
    where submission_id = new.submission_id
  ) >= 3 then
    raise exception 'A submission can have at most three photos';
  end if;

  if not exists (
    select 1
    from public.submissions
    where id = new.submission_id
      and submitter_id = new.submitter_id
      and status = 'draft'::public.submission_status
  ) then
    raise exception 'Photos can only be added to an owned draft';
  end if;

  return new;
end;
$$;

create trigger submission_photos_enforce_limit
before insert on public.submission_photos
for each row execute function private.enforce_submission_photo_limit();

revoke all on function private.enforce_submission_photo_limit() from public;

create or replace function public.submit_submission(submission_to_submit uuid)
returns public.submissions
language plpgsql
security definer
set search_path = ''
as $$
declare
  submitted public.submissions;
begin
  update public.submissions
  set
    status = 'pending_review'::public.submission_status,
    submitted_at = now(),
    updated_at = now()
  where id = submission_to_submit
    and submitter_id = (select auth.uid())
    and status = 'draft'::public.submission_status
    and nullif(btrim(name), '') is not null
    and nullif(btrim(description), '') is not null
    and category is not null
    and nullif(btrim(neighborhood), '') is not null
    and location_visibility is not null
    and nullif(btrim(contact_email), '') is not null
    and nullif(btrim(website_url), '') is not null
    and nullif(btrim(submitter_relationship), '') is not null
    and (
      nullif(btrim(coalesce(source_url, '')), '') is not null
      or nullif(btrim(coalesce(supporting_note, '')), '') is not null
    )
    and (
      (
        location_visibility = 'exact'::public.location_visibility
        and nullif(btrim(address), '') is not null
        and latitude is not null
        and longitude is not null
      )
      or (
        location_visibility = 'approximate'::public.location_visibility
        and latitude is not null
        and longitude is not null
      )
      or location_visibility = 'neighborhood_only'::public.location_visibility
    )
  returning * into submitted;

  if submitted.id is null then
    raise exception 'Submission is incomplete, unavailable, or not editable';
  end if;

  return submitted;
end;
$$;

revoke all on function public.submit_submission(uuid) from public;
grant execute on function public.submit_submission(uuid) to authenticated;

alter table public.submissions enable row level security;
alter table public.submission_photos enable row level security;

create policy "submissions_select_own_or_admin"
on public.submissions
for select
to authenticated
using (
  (select auth.uid()) = submitter_id
  or (select private.has_role('admin'::public.app_role))
);

create policy "submissions_insert_own_draft"
on public.submissions
for insert
to authenticated
with check (
  (select auth.uid()) = submitter_id
  and status = 'draft'::public.submission_status
  and submitted_at is null
);

create policy "submissions_update_own_draft"
on public.submissions
for update
to authenticated
using (
  (select auth.uid()) = submitter_id
  and status = 'draft'::public.submission_status
)
with check (
  (select auth.uid()) = submitter_id
  and status = 'draft'::public.submission_status
  and submitted_at is null
);

create policy "submissions_delete_own_draft"
on public.submissions
for delete
to authenticated
using (
  (select auth.uid()) = submitter_id
  and status = 'draft'::public.submission_status
);

create policy "submission_photos_select_own_or_admin"
on public.submission_photos
for select
to authenticated
using (
  (select auth.uid()) = submitter_id
  or (select private.has_role('admin'::public.app_role))
);

create policy "submission_photos_insert_own_draft"
on public.submission_photos
for insert
to authenticated
with check (
  (select auth.uid()) = submitter_id
  and exists (
    select 1
    from public.submissions
    where submissions.id = submission_photos.submission_id
      and submissions.submitter_id = (select auth.uid())
      and submissions.status = 'draft'::public.submission_status
  )
);

create policy "submission_photos_delete_own_draft"
on public.submission_photos
for delete
to authenticated
using (
  (select auth.uid()) = submitter_id
  and exists (
    select 1
    from public.submissions
    where submissions.id = submission_photos.submission_id
      and submissions.submitter_id = (select auth.uid())
      and submissions.status = 'draft'::public.submission_status
  )
);

revoke all on table public.submissions from anon;
revoke all on table public.submissions from authenticated;
grant select, insert, delete on table public.submissions to authenticated;
grant update (
  name,
  description,
  category,
  address,
  neighborhood,
  location_visibility,
  latitude,
  longitude,
  contact_email,
  website_url,
  submitter_relationship,
  source_url,
  supporting_note
) on table public.submissions to authenticated;

revoke all on table public.submission_photos from anon;
revoke all on table public.submission_photos from authenticated;
grant select, insert, delete on table public.submission_photos to authenticated;

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'submission-photos',
  'submission-photos',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "submission_photo_objects_select_own_or_admin"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'submission-photos'
  and (
    owner_id = (select auth.uid()::text)
    or (select private.has_role('admin'::public.app_role))
  )
);

create policy "submission_photo_objects_insert_own_draft"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'submission-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and exists (
    select 1
    from public.submissions
    where submissions.id::text = (storage.foldername(name))[2]
      and submissions.submitter_id = (select auth.uid())
      and submissions.status = 'draft'::public.submission_status
  )
);

create policy "submission_photo_objects_delete_own_draft"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'submission-photos'
  and owner_id = (select auth.uid()::text)
  and exists (
    select 1
    from public.submissions
    where submissions.id::text = (storage.foldername(name))[2]
      and submissions.submitter_id = (select auth.uid())
      and submissions.status = 'draft'::public.submission_status
  )
);
