-- Backfill missing coordinates for approved spaces so locality-level rows can
-- render on the public map with approximate visibility, while a smaller set of
-- rows with public street-address evidence receive exact coordinates.

with missing_spaces as (
  select
    spaces.slug,
    spaces.city,
    spaces.neighborhood
  from public.spaces as spaces
  where spaces.status = 'approved'
    and (spaces.latitude is null or spaces.longitude is null)
),
manual_updates (
  slug,
  latitude,
  longitude,
  target_visibility,
  note_suffix
) as (
  values
    (
      'cne-1233-almalagues',
      40.133594::double precision,
      -8.387501::double precision,
      'exact',
      'Coordinates backfilled on 2026-08-03 from the official CNE Coimbra address, cross-checked against codigo-postal.pt street geolocation.'
    ),
    (
      'cne-1360-souselas',
      40.306782::double precision,
      -8.399402::double precision,
      'approximate',
      'Coordinates backfilled on 2026-08-03 from the official CNE Coimbra address postcode area (3020-521 Botao), cross-checked against codigo-postal.pt locality geolocation.'
    ),
    (
      'cne-162-santa-clara',
      40.202364::double precision,
      -8.435932::double precision,
      'exact',
      'Coordinates backfilled on 2026-08-03 from the official CNE Coimbra address, cross-checked against codigo-postal.pt street geolocation.'
    ),
    (
      'cne-163-coimbra',
      40.208728::double precision,
      -8.428403::double precision,
      'exact',
      'Coordinates backfilled on 2026-08-03 from the official CNE Coimbra address, cross-checked against codigo-postal.pt street geolocation.'
    ),
    (
      'cne-358-se-nova',
      40.210569::double precision,
      -8.426813::double precision,
      'exact',
      'Coordinates backfilled on 2026-08-03 from the official CNE Coimbra address, cross-checked against codigo-postal.pt street geolocation.'
    ),
    (
      'cne-363-coselhas',
      40.250392::double precision,
      -8.414694::double precision,
      'approximate',
      'Coordinates backfilled on 2026-08-03 from the official CNE Coimbra postcode area (3020-154), cross-checked against codigo-postal.pt locality geolocation.'
    ),
    (
      'cne-656-coimbra',
      40.196471::double precision,
      -8.420504::double precision,
      'exact',
      'Coordinates backfilled on 2026-08-03 from the official CNE Coimbra address, cross-checked against codigo-postal.pt and ciberforma.pt street geolocation.'
    ),
    (
      'cne-668-pedrulha',
      40.232137::double precision,
      -8.436958::double precision,
      'approximate',
      'Coordinates backfilled on 2026-08-03 from the official CNE Coimbra postcode area (3025-119), cross-checked against codigo-postal.pt locality geolocation.'
    ),
    (
      'cne-796-coimbra',
      40.125145::double precision,
      -8.444495::double precision,
      'exact',
      'Coordinates backfilled on 2026-08-03 from the official CNE Coimbra address, cross-checked against codigo-postal.pt street geolocation.'
    ),
    (
      'cne-876-coimbra',
      40.306978::double precision,
      -8.398606::double precision,
      'exact',
      'Coordinates backfilled on 2026-08-03 from the official CNE Coimbra address, cross-checked against codigo-postal.pt street geolocation.'
    ),
    (
      'cne-919-lamarosa',
      40.260305::double precision,
      -8.577405::double precision,
      'approximate',
      'Coordinates backfilled on 2026-08-03 from the official CNE Coimbra address street area, cross-checked against codigo-postal.pt geolocation for Rua das Laranjeiras.'
    ),
    (
      'refood-coimbra',
      40.200625::double precision,
      -8.406402::double precision,
      'exact',
      'Coordinates backfilled on 2026-08-03 from the official REFOOD Coimbra address, cross-checked against codigo-postal.pt street geolocation.'
    ),
    (
      'refood-estrela',
      38.7101::double precision,
      -9.16049::double precision,
      'exact',
      'Coordinates backfilled on 2026-08-03 from the official REFOOD Estrela page address (Rua da Lapa, 84), cross-checked against Mapcarta/OpenStreetMap.'
    ),
    (
      'refood-santo-antonio',
      38.723788::double precision,
      -9.145765::double precision,
      'exact',
      'Coordinates backfilled on 2026-08-03 from the public REUSE MAP listing address (Rua de Santa Marta, 55), cross-checked against codigo-postal.pt.'
    ),
    (
      'refood-belem',
      38.70055::double precision,
      -9.20597::double precision,
      'exact',
      'Coordinates backfilled on 2026-08-03 from the public REUSE MAP listing address (Rua dos Jeronimos, 54), cross-checked against public lodging map listings for the same door.'
    ),
    (
      'cne-541-pio-xii',
      38.7484::double precision,
      -9.15256::double precision,
      'exact',
      'Coordinates backfilled on 2026-08-03 from the Agrupamento 541 Pio XII location at Colegio Universitario Pio XII, cross-checked against Lisboa Escutismo, Colegio Pio XII, and Mapcarta/OpenStreetMap.'
    )
),
same_neighborhood_updates as (
  select
    missing_spaces.slug,
    round(avg(nearby.latitude)::numeric, 6)::double precision as latitude,
    round(avg(nearby.longitude)::numeric, 6)::double precision as longitude,
    'approximate' as target_visibility,
    'Coordinates backfilled on 2026-08-03 by averaging existing approved coordinates in the same city and neighborhood.' as note_suffix
  from missing_spaces
  join public.spaces as nearby
    on nearby.status = 'approved'
   and nearby.latitude is not null
   and nearby.longitude is not null
   and nearby.slug <> missing_spaces.slug
   and lower(nearby.city) = lower(missing_spaces.city)
   and lower(nearby.neighborhood) = lower(missing_spaces.neighborhood)
  left join manual_updates
    on manual_updates.slug = missing_spaces.slug
  where manual_updates.slug is null
  group by missing_spaces.slug
),
all_updates as (
  select * from manual_updates
  union all
  select * from same_neighborhood_updates
)
update public.spaces as spaces
set
  latitude = all_updates.latitude,
  longitude = all_updates.longitude,
  location_visibility = all_updates.target_visibility,
  supporting_note = concat_ws(
    ' ',
    nullif(spaces.supporting_note, ''),
    all_updates.note_suffix
  )
from all_updates
where spaces.slug = all_updates.slug
  and spaces.status = 'approved'
  and (spaces.latitude is null or spaces.longitude is null);
