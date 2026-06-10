-- =============================================================
-- Add public position status to organizations
-- =============================================================

create type public.public_position_status as enum (
  'unknown',
  'no_stated_public_position',
  'has_stated_public_position'
);

alter table public.organizations
  add column public_position_status public.public_position_status not null default 'unknown',
  add column public_position_text text;
