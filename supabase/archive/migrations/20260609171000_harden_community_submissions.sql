revoke execute on function public.submit_submission(uuid) from anon;

create index submission_photos_submitter_idx
on public.submission_photos (submitter_id);
