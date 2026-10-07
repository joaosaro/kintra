-- Merge teaser copy into the canonical description field before removing the
-- separate short description column.
update public.organizations
set description = coalesce(
  nullif(btrim(description), ''),
  nullif(btrim(short_description), ''),
  ''
)
where nullif(btrim(description), '') is null;

alter table public.organizations
  drop column if exists short_description;
