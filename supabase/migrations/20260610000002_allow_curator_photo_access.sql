-- Curator photo access is already established by the merge_submissions_into_organizations
-- migration (org_photos_select_own_or_curator and org_photo_objects_select_own_or_curator
-- policies). This migration is intentionally a no-op.
select 1;
