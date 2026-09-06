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
      when lower(coalesce(new.email, '')) = lower(
        coalesce(nullif(current_setting('kintrae.bootstrap_admin_email', true), ''), '')
      )
        then 'admin'::public.app_role
      else 'member'::public.app_role
    end
  );

  return new;
end;
$$;

update public.user_roles
set
  role = 'admin'::public.app_role,
  updated_at = now()
from auth.users
where
  auth.users.id = public.user_roles.user_id
  and lower(coalesce(auth.users.email, '')) = lower(
    coalesce(nullif(current_setting('kintrae.bootstrap_admin_email', true), ''), '')
  );
