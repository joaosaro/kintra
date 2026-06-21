-- Organization names are proper names, not localized profile content.
-- Preserve the canonical value and remove the language-specific variants.
update public.organizations
set name = coalesce(
  nullif(btrim(name), ''),
  nullif(btrim(name_pt), ''),
  nullif(btrim(name_en), '')
);

alter table public.organizations
  drop column if exists name_pt,
  drop column if exists name_en;
