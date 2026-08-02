-- Seed AEP local scout groups in the Lisbon metropolitan area.
-- Rows are locality-level because the official AEP groups page lists group
-- locality and contact channel, not public street addresses for every group.

do $$
begin
  if exists (
    select 1
    from pg_trigger
    where tgname = 'initiatives_protect_umbrella_managed_fields'
      and tgrelid = 'public.initiatives'::regclass
  ) then
    alter table public.initiatives disable trigger initiatives_protect_umbrella_managed_fields;
  end if;

  if exists (
    select 1
    from pg_trigger
    where tgname = 'spaces_protect_umbrella_managed_fields'
      and tgrelid = 'public.spaces'::regclass
  ) then
    alter table public.spaces disable trigger spaces_protect_umbrella_managed_fields;
  end if;
end
$$;

with umbrella as (
  insert into public.initiatives (
    slug,
    name,
    acronym,
    description,
    organization_legal_form,
    primary_category,
    categories,
    city,
    neighborhood,
    address,
    postal_code,
    website_url,
    email,
    contact_email,
    phone,
    tags,
    location_visibility,
    status,
    source_url,
    supporting_note,
    is_umbrella,
    umbrella_aliases,
    religious_affiliation_status,
    religious_affiliation_text
  )
  values (
    'aep-associacao-dos-escoteiros-de-portugal',
    'AEP - Associação dos Escoteiros de Portugal',
    'AEP',
    'A Associação dos Escoteiros de Portugal é uma associação juvenil educativa, independente e interconfessional, com grupos locais de escoteiros em Portugal. Este perfil agrega espaços locais da AEP conhecidos pela Kintrae.',
    'association',
    'education',
    array['education', 'other']::text[],
    'Lisbon',
    'Centro Histórico',
    'Rua Rodrigo da Fonseca, 56',
    '1250-193 Lisboa',
    'https://escoteiros.pt',
    'geral@escoteiros.pt',
    'geral@escoteiros.pt',
    '+351 21 363 93 39',
    array['children', 'volunteering', 'registered-association']::text[],
    'neighborhood_only',
    'approved',
    'https://escoteiros.pt/escoteiros-de-portugal/',
    'Umbrella profile for AEP local scout groups in the Lisbon metropolitan area. Child spaces are seeded from the official AEP groups listing.',
    true,
    array[
      'AEP',
      'Associação dos Escoteiros de Portugal',
      'Escoteiros de Portugal',
      'Escoteiros AEP'
    ]::text[],
    'faith_based',
    'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'
  )
  on conflict (slug) do update
  set
    name = excluded.name,
    acronym = excluded.acronym,
    description = excluded.description,
    organization_legal_form = excluded.organization_legal_form,
    primary_category = excluded.primary_category,
    categories = excluded.categories,
    city = excluded.city,
    neighborhood = excluded.neighborhood,
    address = excluded.address,
    postal_code = excluded.postal_code,
    website_url = excluded.website_url,
    email = excluded.email,
    contact_email = excluded.contact_email,
    phone = excluded.phone,
    tags = excluded.tags,
    location_visibility = excluded.location_visibility,
    status = excluded.status,
    source_url = excluded.source_url,
    supporting_note = excluded.supporting_note,
    is_umbrella = excluded.is_umbrella,
    umbrella_aliases = excluded.umbrella_aliases,
    religious_affiliation_status = excluded.religious_affiliation_status,
    religious_affiliation_text = excluded.religious_affiliation_text
  returning *
), seed_rows (slug, name, acronym, description, organization_legal_form, primary_category, categories, city, neighborhood, address, postal_code, website_url, email, contact_email, phone, tags, latitude, longitude, location_visibility, status, source_url, supporting_note, umbrella_relationship_label, umbrella_sort_order, umbrella_aliases, religious_affiliation_status, religious_affiliation_text) as (
  values
  ('aep-1-lisboa', 'Escoteiros AEP Grupo 1 - Lisboa', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Lisboa.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Lisboa', 'Lisboa', '', '', 'grupo1@escoteiros.pt', 'grupo1@escoteiros.pt', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 1, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-2-lisboa', 'Escoteiros AEP Grupo 2 - Lisboa', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Lisboa.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Lisboa', 'Lisboa', '', 'http://segundogrupo.com', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 2, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-7-lisboa', 'Escoteiros AEP Grupo 7 - Lisboa', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Lisboa.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Lisboa', 'Lisboa', '', 'http://grupo7.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 3, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-9-santo-antonio-dos-cavaleiros', 'Escoteiros AEP Grupo 9 - Santo António dos Cavaleiros', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Santo António dos Cavaleiros.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Santo António dos Cavaleiros', 'Santo António dos Cavaleiros, Loures', '', '', 'grupo9@escoteiros.pt', 'grupo9@escoteiros.pt', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 4, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-11-odivelas', 'Escoteiros AEP Grupo 11 - Odivelas', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Odivelas.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Odivelas', 'Odivelas', '', 'http://grupo11.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 5, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-12-sassoeiros', 'Escoteiros AEP Grupo 12 - Sassoeiros', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Sassoeiros.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Sassoeiros', 'Sassoeiros, Cascais', '', 'http://grupo12.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 6, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-16-carcavelos', 'Escoteiros AEP Grupo 16 - Carcavelos', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Carcavelos.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Carcavelos', 'Carcavelos, Cascais', '', 'http://grupo16.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 7, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-23-queluz', 'Escoteiros AEP Grupo 23 - Queluz', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Queluz.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Queluz', 'Queluz, Sintra', '', 'http://grupo23.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 8, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-40-palmela', 'Escoteiros AEP Grupo 40 - Palmela', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Palmela.', 'association', 'education', array['education', 'other']::text[], 'Setúbal', 'Palmela', 'Palmela', '', '', 'grupo40@escoteiros.pt', 'grupo40@escoteiros.pt', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 9, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-48-damaia', 'Escoteiros AEP Grupo 48 - Damaia', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Damaia.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Damaia', 'Damaia, Amadora', '', 'http://grupo48.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 10, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-50-alvalade', 'Escoteiros AEP Grupo 50 - Alvalade', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Alvalade.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Alvalade', 'Alvalade, Lisboa', '', '', 'grupo50@escoteiros.pt', 'grupo50@escoteiros.pt', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 11, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-78-benfica', 'Escoteiros AEP Grupo 78 - Benfica', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Benfica.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Benfica', 'Benfica, Lisboa', '', '', 'grupo78@escoteiros.pt', 'grupo78@escoteiros.pt', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 12, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-82-algueirao-mem-martins', 'Escoteiros AEP Grupo 82 - Algueirão-Mem Martins', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Algueirão-Mem Martins.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Algueirão-Mem Martins', 'Algueirão-Mem Martins, Sintra', '', 'http://grupo82.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 13, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-88-buraca', 'Escoteiros AEP Grupo 88 - Buraca', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Buraca.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Buraca', 'Buraca, Amadora', '', '', 'grupo88@escoteiros.pt', 'grupo88@escoteiros.pt', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 14, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-93-sintra', 'Escoteiros AEP Grupo 93 - Sintra', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Sintra.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Sintra', 'Sintra', '', 'http://grupo93.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 15, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-94-lisboa', 'Escoteiros AEP Grupo 94 - Lisboa', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Lisboa.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Lisboa', 'Lisboa', '', 'http://grupo94.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 16, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-107-cascais', 'Escoteiros AEP Grupo 107 - Cascais', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Cascais.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Cascais', 'Cascais', '', 'http://grupo107.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 17, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-122-mira-sintra', 'Escoteiros AEP Grupo 122 - Mira Sintra', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Mira Sintra.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Mira Sintra', 'Mira Sintra, Sintra', '', 'http://grupo122.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 18, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-123-montijo', 'Escoteiros AEP Grupo 123 - Montijo', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Montijo.', 'association', 'education', array['education', 'other']::text[], 'Setúbal', 'Montijo', 'Montijo', '', 'http://grupo123.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 19, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-142-camaroes', 'Escoteiros AEP Grupo 142 - Camarões', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Camarões.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Camarões', 'Camarões, Sintra', '', 'http://grupo142.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 20, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-150-s-miguel-das-encostas', 'Escoteiros AEP Grupo 150 - S. Miguel das Encostas', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in S. Miguel das Encostas.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'S. Miguel das Encostas', 'S. Miguel das Encostas, Cascais', '', 'http://grupo150.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 21, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-173-charneca-da-caparica', 'Escoteiros AEP Grupo 173 - Charneca da Caparica', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Charneca da Caparica.', 'association', 'education', array['education', 'other']::text[], 'Setúbal', 'Charneca da Caparica', 'Charneca da Caparica, Almada', '', '', 'grupo173@escoteiros.pt', 'grupo173@escoteiros.pt', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 22, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-178-merces', 'Escoteiros AEP Grupo 178 - Mercês', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Mercês.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Mercês', 'Mercês, Sintra', '', 'http://grupo178.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 23, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-189-vialonga', 'Escoteiros AEP Grupo 189 - Vialonga', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Vialonga.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Vialonga', 'Vialonga, Vila Franca de Xira', '', '', 'grupo189@escoteiros.pt', 'grupo189@escoteiros.pt', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 24, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-206-setubal', 'Escoteiros AEP Grupo 206 - Setúbal', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Setúbal.', 'association', 'education', array['education', 'other']::text[], 'Setúbal', 'Setúbal', 'Setúbal', '', '', 'grupo206@escoteiros.pt', 'grupo206@escoteiros.pt', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 25, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-215-sao-marcos', 'Escoteiros AEP Grupo 215 - São Marcos', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in São Marcos.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'São Marcos', 'São Marcos, Sintra', '', 'http://grupo215.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 26, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-231-azeitao', 'Escoteiros AEP Grupo 231 - Azeitão', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Azeitão.', 'association', 'education', array['education', 'other']::text[], 'Setúbal', 'Azeitão', 'Azeitão, Setúbal', '', 'http://grupo231.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 27, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-232-quinta-do-conde', 'Escoteiros AEP Grupo 232 - Quinta do Conde', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Quinta do Conde.', 'association', 'education', array['education', 'other']::text[], 'Setúbal', 'Quinta do Conde', 'Quinta do Conde, Sesimbra', '', 'http://grupo232.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 28, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-242-corroios', 'Escoteiros AEP Grupo 242 - Corroios', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Corroios.', 'association', 'education', array['education', 'other']::text[], 'Setúbal', 'Corroios', 'Corroios, Seixal', '', 'http://grupo242.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 29, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-250-mafra', 'Escoteiros AEP Grupo 250 - Mafra', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Mafra.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Mafra', 'Mafra', '', 'http://grupo250.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 30, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-255-alcochete', 'Escoteiros AEP Grupo 255 - Alcochete', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Alcochete.', 'association', 'education', array['education', 'other']::text[], 'Setúbal', 'Alcochete', 'Alcochete', '', '', 'grupo255@escoteiros.pt', 'grupo255@escoteiros.pt', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 31, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-257-povoa-de-santa-iria', 'Escoteiros AEP Grupo 257 - Póvoa de Santa Iria', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Póvoa de Santa Iria.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Póvoa de Santa Iria', 'Póvoa de Santa Iria, Vila Franca de Xira', '', '', 'grupo257@escoteiros.pt', 'grupo257@escoteiros.pt', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 32, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-260-seixal', 'Escoteiros AEP Grupo 260 - Seixal', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Seixal.', 'association', 'education', array['education', 'other']::text[], 'Setúbal', 'Seixal', 'Seixal', '', 'http://grupo260.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 33, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-261-setubal-sado', 'Escoteiros AEP Grupo 261 - Setúbal-Sado', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Setúbal-Sado.', 'association', 'education', array['education', 'other']::text[], 'Setúbal', 'Setúbal-Sado', 'Setúbal-Sado, Setúbal', '', '', 'grupo261@escoteiros.pt', 'grupo261@escoteiros.pt', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 34, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-264-barreiro', 'Escoteiros AEP Grupo 264 - Barreiro', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Barreiro.', 'association', 'education', array['education', 'other']::text[], 'Setúbal', 'Barreiro', 'Barreiro', '', '', 'grupo264@escoteiros.pt', 'grupo264@escoteiros.pt', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 35, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-266-santo-antao-do-tojal', 'Escoteiros AEP Grupo 266 - Santo Antão do Tojal', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Santo Antão do Tojal.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Santo Antão do Tojal', 'Santo Antão do Tojal, Loures', '', '', 'grupo266@escoteiros.pt', 'grupo266@escoteiros.pt', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 36, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-269-fernao-ferro', 'Escoteiros AEP Grupo 269 - Fernão Ferro', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Fernão Ferro.', 'association', 'education', array['education', 'other']::text[], 'Setúbal', 'Fernão Ferro', 'Fernão Ferro, Seixal', '', 'http://grupo269.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 37, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-270-almada', 'Escoteiros AEP Grupo 270 - Almada', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Almada.', 'association', 'education', array['education', 'other']::text[], 'Setúbal', 'Almada', 'Almada', '', '', 'grupo270@escoteiros.pt', 'grupo270@escoteiros.pt', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 38, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-272-ericeira', 'Escoteiros AEP Grupo 272 - Ericeira', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Ericeira.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Ericeira', 'Ericeira, Mafra', '', '', 'grupo272@escoteiros.pt', 'grupo272@escoteiros.pt', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 39, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-277-varge-mondar', 'Escoteiros AEP Grupo 277 - Varge Mondar', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Varge Mondar.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Varge Mondar', 'Varge Mondar, Sintra', '', 'http://grupo277.escoteiros.pt', '', '', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 40, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.'),
  ('aep-278-venda-do-pinheiro', 'Escoteiros AEP Grupo 278 - Venda do Pinheiro', 'AEP', 'Local scout group of Associação dos Escoteiros de Portugal in Venda do Pinheiro.', 'association', 'education', array['education', 'other']::text[], 'Lisbon', 'Venda do Pinheiro', 'Venda do Pinheiro, Mafra', '', '', 'grupo278@escoteiros.pt', 'grupo278@escoteiros.pt', '', array['children', 'volunteering', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://escoteiros.pt/contactos/grupos-chefias-regionais/', 'Seeded from official AEP group listing at locality level; exact public meeting address was not listed in the source.', 'Part of', 41, array['AEP', 'Associação dos Escoteiros de Portugal', 'Escoteiros AEP']::text[], 'faith_based', 'AEP publicly describes itself as interconfessional and plural, accepts members from many religious backgrounds, and is independent from religious structures; no single official religious affiliation is stated.')
)
insert into public.spaces (
  slug,
  name,
  acronym,
  description,
  organization_legal_form,
  primary_category,
  categories,
  city,
  neighborhood,
  address,
  postal_code,
  website_url,
  email,
  contact_email,
  phone,
  tags,
  latitude,
  longitude,
  location_visibility,
  status,
  source_url,
  supporting_note,
  is_umbrella,
  umbrella_initiative_id,
  umbrella_relationship_label,
  umbrella_sort_order,
  umbrella_aliases,
  religious_affiliation_status,
  religious_affiliation_text
)
select
  seed_rows.slug,
  seed_rows.name,
  seed_rows.acronym,
  seed_rows.description,
  seed_rows.organization_legal_form,
  seed_rows.primary_category,
  seed_rows.categories,
  seed_rows.city,
  seed_rows.neighborhood,
  seed_rows.address,
  seed_rows.postal_code,
  seed_rows.website_url,
  seed_rows.email,
  seed_rows.contact_email,
  seed_rows.phone,
  seed_rows.tags,
  seed_rows.latitude::double precision,
  seed_rows.longitude::double precision,
  seed_rows.location_visibility,
  seed_rows.status,
  seed_rows.source_url,
  seed_rows.supporting_note,
  false,
  umbrella.id,
  seed_rows.umbrella_relationship_label,
  seed_rows.umbrella_sort_order,
  seed_rows.umbrella_aliases,
  seed_rows.religious_affiliation_status::public.religious_affiliation_status,
  seed_rows.religious_affiliation_text
from seed_rows
cross join umbrella
on conflict (slug) do update
set
  name = excluded.name,
  acronym = excluded.acronym,
  description = excluded.description,
  organization_legal_form = excluded.organization_legal_form,
  primary_category = excluded.primary_category,
  categories = excluded.categories,
  city = excluded.city,
  neighborhood = excluded.neighborhood,
  address = excluded.address,
  postal_code = excluded.postal_code,
  website_url = excluded.website_url,
  email = excluded.email,
  contact_email = excluded.contact_email,
  phone = excluded.phone,
  tags = excluded.tags,
  latitude = excluded.latitude,
  longitude = excluded.longitude,
  location_visibility = excluded.location_visibility,
  status = excluded.status,
  source_url = excluded.source_url,
  supporting_note = excluded.supporting_note,
  is_umbrella = excluded.is_umbrella,
  umbrella_initiative_id = excluded.umbrella_initiative_id,
  umbrella_relationship_label = excluded.umbrella_relationship_label,
  umbrella_sort_order = excluded.umbrella_sort_order,
  umbrella_aliases = excluded.umbrella_aliases,
  religious_affiliation_status = excluded.religious_affiliation_status,
  religious_affiliation_text = excluded.religious_affiliation_text;

do $$
begin
  if exists (
    select 1
    from pg_trigger
    where tgname = 'spaces_protect_umbrella_managed_fields'
      and tgrelid = 'public.spaces'::regclass
  ) then
    alter table public.spaces enable trigger spaces_protect_umbrella_managed_fields;
  end if;

  if exists (
    select 1
    from pg_trigger
    where tgname = 'initiatives_protect_umbrella_managed_fields'
      and tgrelid = 'public.initiatives'::regclass
  ) then
    alter table public.initiatives enable trigger initiatives_protect_umbrella_managed_fields;
  end if;
end
$$;
