-- Preserve the canonical short description, falling back to a translated
-- value only for rows where it is currently blank.
update public.organizations
set short_description = coalesce(
  nullif(btrim(short_description_pt), ''),
  nullif(btrim(short_description_en), ''),
  ''
)
where nullif(btrim(short_description), '') is null;

alter table public.organizations
  drop column if exists short_description_pt,
  drop column if exists short_description_en;

grant update (short_description) on table public.organizations to authenticated;
