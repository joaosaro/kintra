-- Reframe public position status as a three-level political alignment disclosure.

alter table public.organizations
  alter column public_position_status drop default;

alter type public.public_position_status rename to public_position_status_old;

create type public.public_position_status as enum (
  'none_disclosed',
  'unofficial_tendency',
  'official_alignment'
);

alter table public.organizations
  alter column public_position_status type public.public_position_status
  using (
    case public_position_status::text
      when 'has_stated_public_position' then 'official_alignment'
      else 'none_disclosed'
    end
  )::public.public_position_status,
  alter column public_position_status set default 'none_disclosed';

drop type public.public_position_status_old;
