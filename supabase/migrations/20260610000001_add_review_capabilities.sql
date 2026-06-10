-- Allow curators (and admins, who outrank curators) to read all submissions
drop policy if exists "submissions_select_own_or_admin" on public.submissions;
drop policy if exists "submissions_select_own_or_curator" on public.submissions;
create policy "submissions_select_own_or_curator"
on public.submissions
for select
to authenticated
using (
  (select auth.uid()) = submitter_id
  or (select private.has_role('curator'::public.app_role))
);

-- Approve: moves pending_review → approved
create or replace function public.approve_submission(submission_to_approve uuid)
returns public.submissions
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.submissions;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  update public.submissions
  set status = 'approved'::public.submission_status, updated_at = now()
  where id = submission_to_approve
    and status = 'pending_review'::public.submission_status
  returning * into result;

  if result.id is null then
    raise exception 'Submission not found or not pending review';
  end if;

  return result;
end;
$$;

revoke all on function public.approve_submission(uuid) from public;
grant execute on function public.approve_submission(uuid) to authenticated;

-- Reject: moves pending_review → rejected
create or replace function public.reject_submission(submission_to_reject uuid)
returns public.submissions
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.submissions;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  update public.submissions
  set status = 'rejected'::public.submission_status, updated_at = now()
  where id = submission_to_reject
    and status = 'pending_review'::public.submission_status
  returning * into result;

  if result.id is null then
    raise exception 'Submission not found or not pending review';
  end if;

  return result;
end;
$$;

revoke all on function public.reject_submission(uuid) from public;
grant execute on function public.reject_submission(uuid) to authenticated;
