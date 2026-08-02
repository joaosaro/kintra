-- Seed REFOOD as an umbrella initiative with Lisbon-area and Coimbra local nuclei.
-- Rows without individually verified public street details stay neighborhood-only.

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
    'refood',
    'REFOOD',
    'REFOOD',
    'A REFOOD é um movimento comunitário que resgata alimentos, alimenta pessoas e inclui a comunidade local através de núcleos locais. Este perfil agrega núcleos REFOOD conhecidos pela Kintrae em Lisboa e Coimbra.',
    'association',
    'food',
    array['food', 'environment', 'other']::text[],
    'Lisbon',
    'Parque das Nações',
    'Av. Mediterrâneo nº 6 A',
    '1990-155 Lisboa',
    'https://re-food.org',
    '',
    '',
    '+351 218 947 100',
    array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[],
    'neighborhood_only',
    'approved',
    'https://re-food.org/nucleos/portugal/',
    'Umbrella profile for REFOOD local nuclei in Grande Lisboa and Coimbra. Child spaces are seeded from the official REFOOD Portugal nuclei listing; individual addresses are included only where official nucleus pages expose public address details.',
    true,
    array[
      'REFOOD',
      'Refood',
      'Re-food',
      'Movimento REFOOD',
      'REFOOD 4 GOOD',
      'Aproveitar para Alimentar'
    ]::text[],
    'non_religious',
    'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'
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
  ('refood-alfragide', 'REFOOD Alfragide', 'REFOOD', 'Local REFOOD nucleus serving the Alfragide community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Alfragide', 'Largo Movimento Forças Armadas, Mercado Municipal Alfragide LJ 1 e 2', '2610-123 Amadora', 'https://re-food.org/nucleos/portugal/alfragide/', 'geral.alfragide@re-food.org', 'geral.alfragide@re-food.org', '+351 964 156 103', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], 38.7354391, -9.2172741, 'exact', 'approved', 'https://re-food.org/nucleos/portugal/alfragide/', 'Seeded from the official REFOOD Alfragide nucleus page, cross-checked against Lisboa Invisível for the local contact email, and geocoded against OpenStreetMap Nominatim. Coordinates are left public because the source resolves to the named REFOOD location.', 'Part of', 1, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-alvalade', 'REFOOD Alvalade', 'REFOOD', 'Local REFOOD nucleus serving the Alvalade community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Alvalade', 'Rua Eduardo Noronha, 51', '1700-151 Lisboa', 'https://re-food.org/nucleos/portugal/alvalade/', 'geral.alvalade@re-food.org', 'geral.alvalade@re-food.org', '+351 967 892 615', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], 38.7539123, -9.1320239, 'exact', 'approved', 'https://re-food.org/nucleos/portugal/alvalade/', 'Seeded from the official REFOOD Alvalade nucleus page, cross-checked against Lisboa Invisível for the local contact email, and geocoded against OpenStreetMap Nominatim. Coordinates are left public because the source resolves to the named REFOOD location.', 'Part of', 2, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-beato', 'REFOOD Beato', 'REFOOD', 'Local REFOOD nucleus serving the Beato community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Beato', 'Rua Silveira Peixoto 1', '1900-381 Lisboa', 'https://re-food.org/nucleos/portugal/beato/', 'geral.beato@re-food.org', 'geral.beato@re-food.org', '', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], 38.7367198, -9.1238230, 'exact', 'approved', 'https://re-food.org/nucleos/portugal/beato/', 'Seeded from the official REFOOD Beato nucleus page, cross-checked against Lisboa Invisível for the local contact email, and geocoded against OpenStreetMap Nominatim. Coordinates are left public because the source resolves to the named REFOOD location.', 'Part of', 3, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-belem', 'REFOOD Belém', 'REFOOD', 'Local REFOOD nucleus serving the Belém community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Belém', 'Belém, Lisboa', '', 'https://re-food.org/nucleos/portugal/belem/', '', '', '', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://re-food.org/nucleos/portugal/', 'Seeded from the official REFOOD Portugal nuclei listing at neighborhood level; individual public street details still need verification.', 'Part of', 4, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-benfica', 'REFOOD Benfica', 'REFOOD', 'Local REFOOD nucleus serving the Benfica community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Benfica', 'Rua Arneiros, 58 - A Tz', '1500-060 Lisboa', 'https://re-food.org/nucleos/portugal/benfica/', 'geral.benfica@re-food.org', 'geral.benfica@re-food.org', '', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], 38.7550212, -9.2005474, 'exact', 'approved', 'https://re-food.org/nucleos/portugal/benfica/', 'Seeded from the official REFOOD Benfica nucleus page, cross-checked against Lisboa Invisível for the local contact email, and geocoded against OpenStreetMap Nominatim. Coordinates are left public because the source resolves to the named REFOOD location.', 'Part of', 5, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-campo-de-ourique', 'REFOOD Campo de Ourique', 'REFOOD', 'Local REFOOD nucleus serving the Campo de Ourique community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Campo de Ourique', 'Rua de S. Joaquim', '1250-234 Lisboa', 'https://re-food.org/nucleos/portugal/campo-de-ourique/', 'geral.campodeourique@re-food.org', 'geral.campodeourique@re-food.org', '+351 964 107 818', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], 38.7181869, -9.1587106, 'exact', 'approved', 'https://re-food.org/nucleos/portugal/campo-de-ourique/', 'Seeded from the official REFOOD Campo de Ourique nucleus page, cross-checked against Lisboa Invisível for the local contact email, and geocoded against OpenStreetMap Nominatim. Coordinates are left public because the source resolves to the named REFOOD location.', 'Part of', 6, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-carnaxide', 'REFOOD Carnaxide', 'REFOOD', 'Local REFOOD nucleus serving the Carnaxide community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Carnaxide', 'Rua João Maria Porto, 2', '2790-199 Carnaxide', 'https://re-food.org/nucleos/portugal/carnaxide/', 'geral.carnaxide@re-food.org', 'geral.carnaxide@re-food.org', '', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], 38.7246673, -9.2261602, 'exact', 'approved', 'https://re-food.org/nucleos/portugal/carnaxide/', 'Seeded from the official REFOOD Carnaxide nucleus page, cross-checked against Lisboa Invisível for the local contact email, and geocoded against OpenStreetMap Nominatim. Coordinates are left public because the source resolves to the named REFOOD location.', 'Part of', 7, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-carnide', 'REFOOD Carnide', 'REFOOD', 'Local REFOOD nucleus serving the Carnide community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Carnide', 'Travessa da Luz, 2', '1600-499 Lisboa', 'https://re-food.org/nucleos/portugal/carnide/', 'geral.carnide@re-food.org', 'geral.carnide@re-food.org', '', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], 38.7596334, -9.1801405, 'exact', 'approved', 'https://re-food.org/nucleos/portugal/carnide/', 'Seeded from the official REFOOD Carnide nucleus page, cross-checked against Lisboa Invisível for the local contact email, and geocoded against OpenStreetMap Nominatim. Coordinates are left public because the source resolves to the named REFOOD location.', 'Part of', 8, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-cascais', 'REFOOD Cascais', 'REFOOD', 'Local REFOOD nucleus serving the Cascais community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Cascais', 'Rua Florbela Espanca, nº 174, Atibá Alcabideche', '', 'https://re-food.org/nucleos/portugal/cascais/', 'geral.cascais@re-food.org', 'geral.cascais@re-food.org', '+351 964 155 435', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], 38.7199398, -9.3794846, 'exact', 'approved', 'https://re-food.org/nucleos/portugal/cascais/', 'Seeded from the official REFOOD Cascais nucleus page, cross-checked against Lisboa Invisível for the local street details and contact fields, and geocoded against OpenStreetMap Nominatim. Coordinates are left public because the source resolves to the named REFOOD location.', 'Part of', 9, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-cascais-cpr', 'REFOOD Cascais CPR', 'REFOOD', 'Local REFOOD nucleus serving the Cascais CPR community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Cascais CPR', 'Quinta da Torre da Aguilha_Edifício Brisa', '2785-599 São Domingos de Rana', 'https://re-food.org/nucleos/portugal/cascais-cpr/', '', '', '+351 964 107 477', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], 38.7099987, -9.3380706, 'exact', 'approved', 'https://re-food.org/nucleos/portugal/cascais-cpr/', 'Seeded from the official REFOOD Cascais CPR nucleus page and geocoded against OpenStreetMap Nominatim. Coordinates are left public because the source resolves to the named REFOOD location.', 'Part of', 10, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-coimbra', 'REFOOD Coimbra', 'REFOOD', 'Local REFOOD nucleus serving the Coimbra community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Coimbra', 'Coimbra', 'Rua do Brasil, nº 4', '3030-775 Coimbra', 'https://re-food.org/nucleos/portugal/coimbra/', '', '', '+351 967 371 662', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://re-food.org/nucleos/portugal/coimbra/', 'Seeded from the official REFOOD Coimbra nucleus page. Coordinates are left unset until separately verified.', 'Part of', 11, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-estrela', 'REFOOD Estrela', 'REFOOD', 'Local REFOOD nucleus serving the Estrela community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Estrela', 'Rua da Lapa, 84', '1200-782 Lisboa', 'https://re-food.org/nucleos/portugal/estrela/', '', '', '+351 964 107 356', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://re-food.org/nucleos/portugal/estrela/', 'Seeded from the official REFOOD Estrela nucleus page. Coordinates are left unset until separately verified.', 'Part of', 12, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-loures-tejo', 'REFOOD Loures Tejo', 'REFOOD', 'Local REFOOD nucleus serving the Loures Tejo community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Loures Tejo', 'Rua do Olival, 3 - Bairro das Palmeiras', '2695-749 São João da Talha', 'https://re-food.org/nucleos/portugal/loures-tejo/', 'geral.lourestejo@re-food.org', 'geral.lourestejo@re-food.org', '', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], 38.8171028, -9.0991595, 'neighborhood_only', 'approved', 'https://re-food.org/?p=12072', 'Seeded from the official REFOOD Loures Tejo nucleus page, cross-checked against Lisboa Invisível for the local contact email, and geocoded against OpenStreetMap Nominatim. Coordinates are left public because the source resolves to the named REFOOD location.', 'Part of', 13, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-lumiar', 'REFOOD Lumiar', 'REFOOD', 'Local REFOOD nucleus serving the Lumiar community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Lumiar', 'Alameda das Linhas de Torres, 117', '1769-001 Lisboa', 'https://re-food.org/nucleos/portugal/lumiar/', 'geral.lumiar@re-food.org', 'geral.lumiar@re-food.org', '+351 964 107 016', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], 38.7656103, -9.1578947, 'neighborhood_only', 'approved', 'https://re-food.org/nucleos/portugal/lumiar/', 'Seeded from the official REFOOD Lumiar nucleus page, cross-checked against Lisboa Invisível for the local contact email, and geocoded against OpenStreetMap Nominatim. Coordinates are left public because the source resolves to the named REFOOD location.', 'Part of', 14, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-misericordia', 'REFOOD Misericórdia', 'REFOOD', 'Local REFOOD nucleus serving the Misericórdia community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Misericórdia', 'Misericórdia, Lisboa', '', 'https://re-food.org/nucleos/portugal/misericordia/', '', '', '', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://re-food.org/nucleos/portugal/', 'Seeded from the official REFOOD Portugal nuclei listing at neighborhood level; individual public street details still need verification.', 'Part of', 15, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-nossa-senhora-de-fatima', 'REFOOD Nossa Senhora de Fátima', 'REFOOD', 'Local REFOOD nucleus serving the Nossa Senhora de Fátima community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Nossa Senhora de Fátima', 'Av. Poeta Mistral - anexo da igreja', '1050-182 Lisboa', 'https://re-food.org/nucleos/portugal/nossa-senhora-de-fatima/', 'geral.nossasenhoradefatima@re-food.org', 'geral.nossasenhoradefatima@re-food.org', '+351 964 107 556', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], 38.7392822, -9.1511411, 'neighborhood_only', 'approved', 'https://re-food.org/nucleos/portugal/nossa-senhora-de-fatima/', 'Seeded from the official REFOOD Nossa Senhora de Fátima nucleus page, cross-checked against Lisboa Invisível for the local contact email, and geocoded against OpenStreetMap Nominatim. Coordinates are left public because the source resolves to the named REFOOD location.', 'Part of', 16, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-oeiras', 'REFOOD Oeiras', 'REFOOD', 'Local REFOOD nucleus serving the Oeiras community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Oeiras', 'Rua Professor Mota Pinto, 6', '2780-275 Oeiras', 'https://re-food.org/nucleos/portugal/oeiras/', 'geral.oeiras@re-food.org', 'geral.oeiras@re-food.org', '', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], 38.6982962, -9.3102914, 'neighborhood_only', 'approved', 'https://re-food.org/nucleos/portugal/oeiras/', 'Seeded from the official REFOOD Oeiras nucleus page, cross-checked against Lisboa Invisível for the local contact email, and geocoded against OpenStreetMap Nominatim. Coordinates are left public because the source resolves to the named REFOOD location.', 'Part of', 17, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-odivelas', 'REFOOD Odivelas', 'REFOOD', 'Local REFOOD nucleus serving the Odivelas community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Odivelas', 'Largo António Aleixo nº 3 RC-B', '2675-227 Odivelas', 'https://re-food.org/nucleos/portugal/odivelas/', 'geral.odivelas@re-food.org', 'geral.odivelas@re-food.org', '219385148 / +351 964155894', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], 38.7952403, -9.1710915, 'neighborhood_only', 'approved', 'https://re-food.org/nucleos/portugal/odivelas/', 'Seeded from the official REFOOD Odivelas nucleus page, cross-checked against Lisboa Invisível for the local contact email, and geocoded against OpenStreetMap Nominatim. Coordinates are left public because the source resolves to the named REFOOD location.', 'Part of', 18, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-olivais', 'REFOOD Olivais', 'REFOOD', 'Local REFOOD nucleus serving the Olivais community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Olivais', 'Av. Cidade de Lourenço Marques, Praceta B - Módulo 7, Olivais', '1800-093 Lisboa', 'https://re-food.org/nucleos/portugal/olivais/', 'geral.olivais@re-food.org', 'geral.olivais@re-food.org', '219385148 (Após as 19h)', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], 38.7646266, -9.1201410, 'neighborhood_only', 'approved', 'https://re-food.org/nucleos/portugal/olivais/', 'Seeded from the official REFOOD Olivais nucleus page, cross-checked against Lisboa Invisível for the local contact email and phone, and geocoded against OpenStreetMap Nominatim. Coordinates are left public because the source resolves to the named REFOOD location.', 'Part of', 19, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-parque-das-nacoes', 'REFOOD Parque das Nações', 'REFOOD', 'Local REFOOD nucleus serving the Parque das Nações community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Parque das Nações', 'Rua Manuel Mendes Lt, 20 - Cave D', '1800-251 Lisboa', 'https://re-food.org/nucleos/portugal/parque-das-nacoes/', 'geral.parquedasnacoes@re-food.org', 'geral.parquedasnacoes@re-food.org', '+351 218 510 275', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], 38.7728580, -9.1015414, 'neighborhood_only', 'approved', 'https://re-food.org/nucleos/portugal/parque-das-nacoes/', 'Seeded from the official REFOOD Parque das Nações nucleus page, cross-checked against Lisboa Invisível for the local contact email, and geocoded against OpenStreetMap Nominatim. Coordinates are left public because the source resolves to the named REFOOD location.', 'Part of', 20, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-penha-de-franca', 'REFOOD Penha de França', 'REFOOD', 'Local REFOOD nucleus serving the Penha de França community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Penha de França', 'Penha de França, Lisboa', '', 'https://re-food.org/nucleos/portugal/penha-de-franca/', '', '', '', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://re-food.org/nucleos/portugal/', 'Seeded from the official REFOOD Portugal nuclei listing at neighborhood level; individual public street details still need verification.', 'Part of', 21, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-rio-de-mouro', 'REFOOD Rio de Mouro', 'REFOOD', 'Local REFOOD nucleus serving the Rio de Mouro community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Rio de Mouro', 'Avenida Gil Eanes - Mercado Municipal, loja 11', '2635-003 Rio de Mouro', 'https://re-food.org/nucleos/portugal/rio-de-mouro/', 'geral.riodemouro@re-food.org', 'geral.riodemouro@re-food.org', '', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], 38.7803242, -9.3220683, 'neighborhood_only', 'approved', 'https://re-food.org/nucleos/portugal/rio-de-mouro/', 'Seeded from the official REFOOD Rio de Mouro nucleus page, cross-checked against Lisboa Invisível for the local contact email, and geocoded against OpenStreetMap Nominatim. Coordinates are left public because the source resolves to the named REFOOD location.', 'Part of', 22, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-santa-clara', 'REFOOD Santa Clara', 'REFOOD', 'Local REFOOD nucleus serving the Santa Clara community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Santa Clara', 'Rua Tito de Morais, 35 - Loja', '1750-318 Lisboa', 'https://re-food.org/nucleos/portugal/santa-clara/', 'geral.santaclara@re-food.org', 'geral.santaclara@re-food.org', '', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], 38.7802855, -9.1484620, 'neighborhood_only', 'approved', 'https://re-food.org/nucleos/portugal/santa-clara/', 'Seeded from the official REFOOD Santa Clara nucleus page, cross-checked against Lisboa Invisível for the local contact email, and geocoded against OpenStreetMap Nominatim. Coordinates are left public because the source resolves to the named REFOOD location.', 'Part of', 23, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-santa-maria-maior', 'REFOOD Santa Maria Maior', 'REFOOD', 'Local REFOOD nucleus serving the Santa Maria Maior community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Santa Maria Maior', 'Rua do Arsenal, J', '1100-038 Lisboa', 'https://re-food.org/nucleos/portugal/santamariamaior/', 'geral.santamariamaior@re-food.org', 'geral.santamariamaior@re-food.org', '+351 963073749', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], 38.7072856, -9.1408235, 'neighborhood_only', 'approved', 'https://re-food.org/nucleos/portugal/santamariamaior/', 'Seeded from the official REFOOD Santa Maria Maior nucleus page, cross-checked against Lisboa Invisível for the local contact email, and geocoded against OpenStreetMap Nominatim. Coordinates are left public because the source resolves to the named REFOOD location.', 'Part of', 24, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-santo-antonio', 'REFOOD Santo António', 'REFOOD', 'Local REFOOD nucleus serving the Santo António community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Santo António', 'Santo António, Lisboa', '', 'https://re-food.org/nucleos/portugal/santo-antonio/', '', '', '', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://re-food.org/nucleos/portugal/', 'Seeded from the official REFOOD Portugal nuclei listing at neighborhood level; individual public street details still need verification.', 'Part of', 25, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-sao-domingos-de-benfica', 'REFOOD São Domingos de Benfica', 'REFOOD', 'Local REFOOD nucleus serving the São Domingos de Benfica community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'São Domingos de Benfica', 'São Domingos de Benfica, Lisboa', '', 'https://re-food.org/nucleos/portugal/sao-domingos-de-benfica/', '', '', '', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], null, null, 'neighborhood_only', 'approved', 'https://re-food.org/nucleos/portugal/', 'Seeded from the official REFOOD Portugal nuclei listing at neighborhood level; individual public street details still need verification.', 'Part of', 26, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-sao-sebastiao', 'REFOOD São Sebastião', 'REFOOD', 'Local REFOOD nucleus serving the São Sebastião community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'São Sebastião', 'Rua S Sebastiao Pedreira, 212', '1050-210 Lisboa', 'https://re-food.org/nucleos/portugal/sao-sebastiao/', 'geral.saosebastiaodapedreira@re-food.org', 'geral.saosebastiaodapedreira@re-food.org', '+351 96 410 77 11', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], 38.7314993, -9.1505904, 'neighborhood_only', 'approved', 'https://re-food.org/nucleos/portugal/sao-sebastiao/', 'Seeded from the official REFOOD São Sebastião nucleus page, cross-checked against Lisboa Invisível for the local contact email, and geocoded against OpenStreetMap Nominatim. Coordinates are left public because the source resolves to the named REFOOD location.', 'Part of', 27, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.'),
  ('refood-telheiras', 'REFOOD Telheiras', 'REFOOD', 'Local REFOOD nucleus serving the Telheiras community.', 'association', 'food', array['food', 'environment', 'other']::text[], 'Lisbon', 'Telheiras', 'Rua Mário Dionisio, loja 2E', '1600-248 Lisboa', 'https://re-food.org/nucleos/portugal/telheiras/', 'geral.telheiras@re-food.org', 'geral.telheiras@re-food.org', '+351 217 574 646 / +351 964 155 994', array['volunteering', 'mutual-aid', 'open-to-new-members', 'registered-association']::text[], 38.7640552, -9.1716706, 'neighborhood_only', 'approved', 'https://re-food.org/nucleos/portugal/telheiras/', 'Seeded from the official REFOOD Telheiras nucleus page, cross-checked against Lisboa Invisível for the local contact email, and geocoded against OpenStreetMap Nominatim. Coordinates are left public because the source resolves to the named REFOOD location.', 'Part of', 28, array['REFOOD', 'Refood', 'Re-food', 'Movimento REFOOD']::text[], 'non_religious', 'REFOOD presents itself as a community food-rescue and solidarity movement; no public religious affiliation is stated in the source used for this seed.')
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
