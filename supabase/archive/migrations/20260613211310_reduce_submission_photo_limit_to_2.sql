delete from public.organization_photos
where id in (
  select id
  from (
    select
      id,
      row_number() over (
        partition by organization_id
        order by sort_order asc, created_at asc, id asc
      ) as position
    from public.organization_photos
  ) ranked
  where ranked.position > 2
);

alter table public.organization_photos
  drop constraint if exists organization_photos_sort_order_check;

alter table public.organization_photos
  add constraint organization_photos_sort_order_check
    check (sort_order between 0 and 1);

create or replace function private.enforce_org_photo_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (
    select count(*) from public.organization_photos
    where organization_id = new.organization_id
  ) >= 2 then
    raise exception 'A submission can have at most two photos';
  end if;

  if not (
    exists (
      select 1 from public.organizations
      where id = new.organization_id
        and submitter_id = new.submitter_id
        and status = 'pending_review'
    )
    or (select private.has_role('curator'::public.app_role))
  ) then
    raise exception 'Photos can only be added to an owned pending review submission or by a curator';
  end if;

  return new;
end;
$$;
