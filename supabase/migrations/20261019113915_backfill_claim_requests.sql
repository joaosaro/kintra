-- Carry over claim requests submitted before claim_requested existed.
--
-- The submission form used to record "I represent this community" by appending
-- this sentence to supporting_note. Pending submissions that still only have the
-- sentence would open no claim when approved, so mark them as requested. The
-- sentence stays in the note for curators. Apply this when the app that writes
-- claim_requested is deployed, so it also catches requests sent until then.

UPDATE public.spaces
SET claim_requested = true
WHERE status = 'pending_review'
  AND NOT claim_requested
  AND supporting_note LIKE '%The submitter requested an ownership claim after approval.%';

UPDATE public.initiatives
SET claim_requested = true
WHERE status = 'pending_review'
  AND NOT claim_requested
  AND supporting_note LIKE '%The submitter requested an ownership claim after approval.%';
