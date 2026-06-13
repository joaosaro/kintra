-- The curator edit endpoint writes these columns through PostgREST. RLS decides
-- which rows curators may edit, while this grant permits the column writes.
grant update (
  public_position_status,
  public_position_text
) on table public.organizations to authenticated;
