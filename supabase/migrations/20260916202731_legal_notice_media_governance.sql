create type public.legal_notice_kind as enum (
  'illegal_content',
  'copyright',
  'image_rights'
);

create type public.legal_notice_status as enum (
  'received',
  'assessing',
  'actioned',
  'no_action',
  'escalated'
);

create table public.media_rights_attestations (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null,
  contributor_id uuid not null references auth.users(id) on delete cascade,
  terms_version text not null,
  warrants_rights boolean not null check (warrants_rights),
  confirms_portrait_consent boolean not null check (confirms_portrait_consent),
  confirms_no_child_without_guardian_consent boolean not null
    check (confirms_no_child_without_guardian_consent),
  accepted_at timestamptz not null default now()
);

-- entry_id can refer to either concrete directory table. The application and
-- RLS ownership check enforce that polymorphic relationship.
alter table public.media_rights_attestations enable row level security;
revoke all on table public.media_rights_attestations from anon, authenticated;
grant select, insert on table public.media_rights_attestations to authenticated;

create policy "media_rights_attestations_insert_own"
on public.media_rights_attestations
for insert
to authenticated
with check (
  contributor_id = (select auth.uid())
  and (
    exists (
      select 1 from public.spaces
      where spaces.id = entry_id and spaces.submitter_id = (select auth.uid())
    )
    or exists (
      select 1 from public.initiatives
      where initiatives.id = entry_id and initiatives.submitter_id = (select auth.uid())
    )
  )
);

create policy "media_rights_attestations_select_own_or_curator"
on public.media_rights_attestations
for select
to authenticated
using (
  contributor_id = (select auth.uid())
  or private.has_role('curator'::public.app_role)
);

create table public.legal_notices (
  id uuid primary key,
  kind public.legal_notice_kind not null,
  content_url text not null check (length(content_url) between 8 and 2000),
  explanation text not null check (length(explanation) between 20 and 8000),
  alleged_legal_ground text,
  reporter_name text,
  reporter_email text not null check (length(reporter_email) between 3 and 320),
  reporter_user_id uuid references auth.users(id) on delete set null default auth.uid(),
  good_faith_confirmed boolean not null check (good_faith_confirmed),
  status public.legal_notice_status not null default 'received',
  factual_basis text,
  policy_or_legal_ground text,
  restriction_scope text,
  restriction_duration text,
  automation_used boolean,
  redress_information text,
  outcome_summary text,
  acknowledged_at timestamptz not null default now(),
  outcome_notified_at timestamptz,
  decided_by uuid references auth.users(id) on delete set null,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index legal_notices_status_created_idx
on public.legal_notices (status, created_at desc);

alter table public.legal_notices enable row level security;
revoke all on table public.legal_notices from anon, authenticated;
grant insert on table public.legal_notices to anon, authenticated;
grant select, update on table public.legal_notices to authenticated;

create policy "legal_notices_insert_public"
on public.legal_notices
for insert
to anon, authenticated
with check (
  (reporter_user_id is null or reporter_user_id = (select auth.uid()))
  and status = 'received'
  and decided_by is null
  and decided_at is null
);

create policy "legal_notices_select_curator"
on public.legal_notices
for select
to authenticated
using (private.has_role('curator'::public.app_role));

create policy "legal_notices_update_curator"
on public.legal_notices
for update
to authenticated
using (private.has_role('curator'::public.app_role))
with check (
  private.has_role('curator'::public.app_role)
  and (decided_by is null or decided_by = (select auth.uid()))
);

create table public.legal_notice_events (
  id uuid primary key default gen_random_uuid(),
  notice_id uuid not null references public.legal_notices(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  event_type text not null check (event_type in ('received', 'assessment_started', 'decision_recorded')),
  from_status public.legal_notice_status,
  to_status public.legal_notice_status not null,
  note text,
  created_at timestamptz not null default now()
);

create index legal_notice_events_notice_created_idx
on public.legal_notice_events (notice_id, created_at);

alter table public.legal_notice_events enable row level security;
revoke all on table public.legal_notice_events from anon, authenticated;
grant select, insert on table public.legal_notice_events to authenticated;

create policy "legal_notice_events_select_curator"
on public.legal_notice_events
for select
to authenticated
using (private.has_role('curator'::public.app_role));

create policy "legal_notice_events_insert_curator"
on public.legal_notice_events
for insert
to authenticated
with check (
  private.has_role('curator'::public.app_role)
  and actor_id = (select auth.uid())
);

comment on table public.media_rights_attestations is
  'Versioned contributor warranties and portrait/child consent confirmations for uploaded media.';
comment on table public.legal_notices is
  'Public DSA illegal-content, copyright, and image-right notices with reasoned moderation outcomes.';
comment on table public.legal_notice_events is
  'Append-only curator audit trail for legal notice assessment and decisions.';

create table public.content_moderation_decisions (
  id uuid primary key default gen_random_uuid(),
  content_type text not null check (content_type in ('community_idea')),
  content_id uuid not null,
  affected_user_id uuid not null references auth.users(id) on delete cascade,
  outcome text not null check (outcome in ('approved', 'restricted')),
  factual_basis text not null,
  policy_or_legal_ground text not null,
  restriction_scope text,
  restriction_duration text,
  automation_used boolean not null default false,
  redress_information text,
  outcome_summary text not null,
  reviewer_id uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);

create index content_moderation_decisions_content_idx
on public.content_moderation_decisions (content_type, content_id, created_at desc);

alter table public.content_moderation_decisions enable row level security;
revoke all on table public.content_moderation_decisions from anon, authenticated;
grant select, insert on table public.content_moderation_decisions to authenticated;

create policy "content_moderation_decisions_select_affected_or_curator"
on public.content_moderation_decisions
for select
to authenticated
using (
  affected_user_id = (select auth.uid())
  or private.has_role('curator'::public.app_role)
);

create policy "content_moderation_decisions_insert_curator"
on public.content_moderation_decisions
for insert
to authenticated
with check (
  private.has_role('curator'::public.app_role)
  and reviewer_id = (select auth.uid())
);

comment on table public.content_moderation_decisions is
  'Append-only statements of reasons for restrictions and other moderation outcomes.';
