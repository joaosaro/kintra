alter table public.organizations
  alter column public_position_status drop default,
  alter column public_position_status drop not null;

alter type public.public_position_status rename to public_position_status_old;

create type public.public_position_status as enum (
  'neutral',
  'unofficial_tendency',
  'official_alignment'
);

alter table public.organizations
  alter column public_position_status type public.public_position_status
  using (
    case
      when public_position_status::text = 'none_disclosed' then null
      else public_position_status::text
    end
  )::public.public_position_status;

drop type public.public_position_status_old;
