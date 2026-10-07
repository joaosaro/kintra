-- Removes the entries created by seed-10k.sql (slug prefix "seed-").
-- Refuses to run outside a marked scratch database.

begin;

do $$
begin
  if to_regclass('private.kintrae_scratch_database') is null then
    raise exception 'Refusing to clean up: not a marked scratch database.';
  end if;
end;
$$;

delete from public.spaces where slug like 'seed-%';
delete from public.initiatives where slug like 'seed-%';
delete from public.umbrella_organizations where slug like 'seed-%';

commit;

select count(*) as approved_entries from public.public_directory_entries;
