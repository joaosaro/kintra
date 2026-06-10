alter table public.submissions
  add column city text not null default 'Lisbon';

grant update (city) on table public.submissions to authenticated;
