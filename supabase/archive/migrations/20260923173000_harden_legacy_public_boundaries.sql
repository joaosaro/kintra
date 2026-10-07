revoke execute on function public.approve_organization(uuid) from public, anon;
revoke execute on function public.reject_organization(uuid) from public, anon;
revoke execute on function public.relinquish_organization_ownership(uuid) from public, anon;
revoke execute on function public.review_organization_claim(uuid, text, text) from public, anon;

create index if not exists content_moderation_decisions_affected_user_idx
  on public.content_moderation_decisions (affected_user_id);
create index if not exists content_moderation_decisions_reviewer_idx
  on public.content_moderation_decisions (reviewer_id);
create index if not exists data_rights_request_events_actor_idx
  on public.data_rights_request_events (actor_id);
create index if not exists data_rights_requests_owner_idx
  on public.data_rights_requests (owner_id);
create index if not exists data_rights_requests_requester_idx
  on public.data_rights_requests (requester_user_id);
create index if not exists legal_notice_events_actor_idx
  on public.legal_notice_events (actor_id);
create index if not exists legal_notices_decided_by_idx
  on public.legal_notices (decided_by);
create index if not exists legal_notices_reporter_idx
  on public.legal_notices (reporter_user_id);
create index if not exists media_rights_attestations_contributor_idx
  on public.media_rights_attestations (contributor_id);
