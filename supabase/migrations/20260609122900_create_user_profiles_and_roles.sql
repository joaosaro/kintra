create type public.app_role as enum ('member', 'curator', 'admin');

create schema if not exists private;

revoke all on schema private from public;
revoke all on schema private from anon;
grant usage on schema private to authenticated;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  avatar_url text,
  locale text not null default 'en' check (locale in ('en', 'pt')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role public.app_role not null default 'member',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is
  'User-owned presentation and personalization data.';
comment on table public.user_roles is
  'Protected application authorization roles.';

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function private.set_updated_at();

create trigger user_roles_set_updated_at
before update on public.user_roles
for each row execute function private.set_updated_at();

create or replace function private.role_rank(role_to_rank public.app_role)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case role_to_rank
    when 'member' then 1
    when 'curator' then 2
    when 'admin' then 3
  end;
$$;

create or replace function private.has_role(required_role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (
      select private.role_rank(user_roles.role)
        >= private.role_rank(required_role)
      from public.user_roles
      where user_roles.user_id = (select auth.uid())
    ),
    false
  );
$$;

revoke all on function private.set_updated_at() from public;
revoke all on function private.role_rank(public.app_role) from public;
revoke all on function private.has_role(public.app_role) from public;
grant execute on function private.has_role(public.app_role) to authenticated;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (
    id,
    display_name,
    avatar_url,
    locale
  )
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      split_part(coalesce(new.email, ''), '@', 1)
    ),
    coalesce(
      new.raw_user_meta_data ->> 'avatar_url',
      new.raw_user_meta_data ->> 'picture'
    ),
    case
      when new.raw_user_meta_data ->> 'locale' in ('en', 'pt')
        then new.raw_user_meta_data ->> 'locale'
      else 'en'
    end
  );

  insert into public.user_roles (user_id, role)
  values (
    new.id,
    case
      when lower(coalesce(new.email, '')) = 'joaovlsaro@gmail.com'
        then 'admin'::public.app_role
      else 'member'::public.app_role
    end
  );

  return new;
end;
$$;

revoke all on function private.handle_new_user() from public;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function private.handle_new_user();

insert into public.profiles (
  id,
  display_name,
  avatar_url,
  locale,
  created_at,
  updated_at
)
select
  users.id,
  coalesce(
    users.raw_user_meta_data ->> 'full_name',
    users.raw_user_meta_data ->> 'name',
    split_part(coalesce(users.email, ''), '@', 1)
  ),
  coalesce(
    users.raw_user_meta_data ->> 'avatar_url',
    users.raw_user_meta_data ->> 'picture'
  ),
  case
    when users.raw_user_meta_data ->> 'locale' in ('en', 'pt')
      then users.raw_user_meta_data ->> 'locale'
    else 'en'
  end,
  users.created_at,
  now()
from auth.users as users
on conflict (id) do nothing;

insert into public.user_roles (
  user_id,
  role,
  created_at,
  updated_at
)
select
  users.id,
  case
    when lower(coalesce(users.email, '')) = 'joaovlsaro@gmail.com'
      then 'admin'::public.app_role
    else 'member'::public.app_role
  end,
  users.created_at,
  now()
from auth.users as users
on conflict (user_id) do nothing;

update public.user_roles
set
  role = 'admin'::public.app_role,
  updated_at = now()
from auth.users
where
  auth.users.id = public.user_roles.user_id
  and lower(coalesce(auth.users.email, '')) = 'joaovlsaro@gmail.com';

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;

create policy "profiles_select_own"
on public.profiles
for select
to authenticated
using ((select auth.uid()) = id);

create policy "profiles_update_own"
on public.profiles
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "user_roles_select_own_or_admin"
on public.user_roles
for select
to authenticated
using (
  (select auth.uid()) = user_id
  or (select private.has_role('admin'::public.app_role))
);

create policy "user_roles_update_admin"
on public.user_roles
for update
to authenticated
using ((select private.has_role('admin'::public.app_role)))
with check ((select private.has_role('admin'::public.app_role)));

revoke all on table public.profiles from anon;
revoke all on table public.profiles from authenticated;
grant select on table public.profiles to authenticated;
grant update (display_name, avatar_url, locale)
on table public.profiles to authenticated;

revoke all on table public.user_roles from anon;
revoke all on table public.user_roles from authenticated;
grant select (user_id, role, created_at, updated_at)
on table public.user_roles to authenticated;
grant update (role)
on table public.user_roles to authenticated;
