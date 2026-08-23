create table public.team_join_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  interests text[] not null default '{}',
  message text,
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

comment on table public.team_join_requests is
  'Authenticated interest from people who want to collaborate on Kintrae.';

create trigger team_join_requests_set_updated_at
before update on public.team_join_requests
for each row execute function private.set_updated_at();

alter table public.team_join_requests enable row level security;

create policy "team_join_requests_select_own_or_admin"
on public.team_join_requests
for select
to authenticated
using (
  (select auth.uid()) = user_id
  or (select private.has_role('admin'::public.app_role))
);

create policy "team_join_requests_insert_own"
on public.team_join_requests
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "team_join_requests_update_admin"
on public.team_join_requests
for update
to authenticated
using ((select private.has_role('admin'::public.app_role)))
with check ((select private.has_role('admin'::public.app_role)));

revoke all on table public.team_join_requests from anon;
revoke all on table public.team_join_requests from authenticated;
grant select, insert on table public.team_join_requests to authenticated;
grant update (status) on table public.team_join_requests to authenticated;

create or replace function private.admin_list_team_join_requests(result_limit integer default 100)
returns table (
  id uuid,
  user_id uuid,
  display_name text,
  email text,
  interests text[],
  message text,
  status text,
  created_at timestamptz,
  updated_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $admin_list_team_join_requests$
begin
  if not (select private.has_role('admin'::public.app_role)) then
    raise exception 'Forbidden';
  end if;

  return query
  select
    team_join_requests.id,
    team_join_requests.user_id,
    profiles.display_name,
    users.email::text,
    team_join_requests.interests,
    team_join_requests.message,
    team_join_requests.status,
    team_join_requests.created_at,
    team_join_requests.updated_at
  from public.team_join_requests
  left join public.profiles
    on profiles.id = team_join_requests.user_id
  left join auth.users
    on users.id = team_join_requests.user_id
  order by
    case team_join_requests.status
      when 'new' then 1
      when 'contacted' then 2
      else 3
    end,
    team_join_requests.created_at desc
  limit greatest(1, least(coalesce(result_limit, 100), 200));
end;
$admin_list_team_join_requests$;

create or replace function public.admin_list_team_join_requests(result_limit integer default 100)
returns table (
  id uuid,
  user_id uuid,
  display_name text,
  email text,
  interests text[],
  message text,
  status text,
  created_at timestamptz,
  updated_at timestamptz
)
language sql
security definer
set search_path = ''
as $public_admin_list_team_join_requests$
  select * from private.admin_list_team_join_requests(result_limit);
$public_admin_list_team_join_requests$;

revoke all on function private.admin_list_team_join_requests(integer) from public;
grant execute on function private.admin_list_team_join_requests(integer) to authenticated;

revoke all on function public.admin_list_team_join_requests(integer) from public;
revoke all on function public.admin_list_team_join_requests(integer) from anon;
grant execute on function public.admin_list_team_join_requests(integer) to authenticated;
