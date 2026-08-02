-- Rename CNE local scout groups so their public names begin with
-- "Escuteiros CNE" while preserving the grouping number and locality.

update public.organizations
set name = regexp_replace(name, '^CNE Agrupamento ', 'Escuteiros CNE Agrupamento ')
where slug like 'cne-%'
  and slug <> 'cne-corpo-nacional-de-escutas'
  and name like 'CNE Agrupamento %';
