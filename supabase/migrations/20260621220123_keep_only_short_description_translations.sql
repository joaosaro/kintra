-- Short description is the only localized organization field. Preserve the
-- best available value in each canonical field before dropping old variants.
update public.organizations
set
  description = coalesce(
    nullif(btrim(description), ''),
    nullif(btrim(description_pt), ''),
    nullif(btrim(description_en), '')
  ),
  entrance_criteria = coalesce(
    nullif(btrim(entrance_criteria), ''),
    nullif(btrim(entrance_criteria_pt), ''),
    nullif(btrim(entrance_criteria_en), '')
  ),
  public_position_text = coalesce(
    nullif(btrim(public_position_text), ''),
    nullif(btrim(public_position_text_pt), ''),
    nullif(btrim(public_position_text_en), '')
  );

alter table public.organizations
  drop column if exists description_pt,
  drop column if exists description_en,
  drop column if exists entrance_criteria_pt,
  drop column if exists entrance_criteria_en,
  drop column if exists public_position_text_pt,
  drop column if exists public_position_text_en;
