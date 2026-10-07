alter table public.organizations
  add column if not exists name_pt text,
  add column if not exists name_en text,
  add column if not exists short_description_pt text,
  add column if not exists short_description_en text,
  add column if not exists description_pt text,
  add column if not exists description_en text,
  add column if not exists entrance_criteria_pt text,
  add column if not exists entrance_criteria_en text,
  add column if not exists public_position_text_pt text,
  add column if not exists public_position_text_en text;

-- Existing seed and profile copy is English. Keep the original columns populated
-- for older clients while recording the actual language instead of treating it as
-- a Portuguese translation.
update public.organizations
set
  name_en = coalesce(name_en, nullif(btrim(name), '')),
  short_description_en = coalesce(short_description_en, nullif(btrim(short_description), '')),
  description_en = coalesce(description_en, nullif(btrim(description), '')),
  entrance_criteria_en = coalesce(entrance_criteria_en, nullif(btrim(entrance_criteria), '')),
  public_position_text_en = coalesce(
    public_position_text_en,
    nullif(btrim(public_position_text), '')
  );

grant update (
  name_pt,
  name_en,
  short_description_pt,
  short_description_en,
  description_pt,
  description_en,
  entrance_criteria_pt,
  entrance_criteria_en,
  public_position_text_pt,
  public_position_text_en
) on table public.organizations to authenticated;
