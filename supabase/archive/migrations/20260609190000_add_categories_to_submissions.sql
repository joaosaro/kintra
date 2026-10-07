alter table public.submissions
  add column categories text[] not null default '{}';

grant update (categories) on table public.submissions to authenticated;
