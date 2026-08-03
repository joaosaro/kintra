-- Correct the 2026-08-03 coordinate backfill by removing unsupported
-- city-center fallback points and upgrading a small set of rows that now have
-- publicly verifiable exact addresses.

with verified_updates (
  slug,
  latitude,
  longitude,
  target_visibility,
  note_suffix
) as (
  values
    (
      'cne-541-pio-xii',
      38.7484::double precision,
      -9.15256::double precision,
      'exact',
      'Coordinates corrected on 2026-08-03 from the Agrupamento 541 Pio XII location at Colegio Universitario Pio XII, cross-checked against Lisboa Escutismo, Colegio Pio XII, and Mapcarta/OpenStreetMap.'
    ),
    (
      'refood-belem',
      38.70055::double precision,
      -9.20597::double precision,
      'exact',
      'Coordinates corrected on 2026-08-03 from the public REUSE MAP listing address (Rua dos Jeronimos, 54), cross-checked against public lodging map listings for the same door.'
    ),
    (
      'refood-estrela',
      38.7101::double precision,
      -9.16049::double precision,
      'exact',
      'Coordinates corrected on 2026-08-03 from the official REFOOD Estrela page address (Rua da Lapa, 84), cross-checked against Mapcarta/OpenStreetMap.'
    ),
    (
      'refood-santo-antonio',
      38.723788::double precision,
      -9.145765::double precision,
      'exact',
      'Coordinates corrected on 2026-08-03 from the public REUSE MAP listing address (Rua de Santa Marta, 55), cross-checked against the Lisboa city directory and codigo-postal.pt.'
    ),
    (
      'refood-sao-domingos-de-benfica',
      38.741737::double precision,
      -9.175684::double precision,
      'exact',
      'Coordinates corrected on 2026-08-03 from the public Santa Casa/IPAV territory map entry for Rua Sao Domingos de Benfica 55/55A, cross-checked against ECOntigo.'
    )
),
cleaned_verified_updates as (
  update public.spaces as spaces
  set
    latitude = verified_updates.latitude,
    longitude = verified_updates.longitude,
    location_visibility = verified_updates.target_visibility,
    supporting_note = concat_ws(
      ' ',
      nullif(
        btrim(
          regexp_replace(
            regexp_replace(
              coalesce(spaces.supporting_note, ''),
              '\s*Coordinates backfilled on 2026-08-03 from the local location taxonomy city center as a last-resort approximate fallback\.',
              '',
              'g'
            ),
            '\s*Coordinates backfilled on 2026-08-03 by averaging existing approved coordinates in the same city and neighborhood\.',
            '',
            'g'
          )
        ),
        ''
      ),
      verified_updates.note_suffix
    )
  from verified_updates
  where spaces.slug = verified_updates.slug
    and spaces.status = 'approved'
  returning spaces.slug
)
update public.spaces as spaces
set
  latitude = null,
  longitude = null,
  location_visibility = 'neighborhood_only',
  supporting_note = concat_ws(
    ' ',
    nullif(
      btrim(
        regexp_replace(
          coalesce(spaces.supporting_note, ''),
          '\s*Coordinates backfilled on 2026-08-03 from the local location taxonomy city center as a last-resort approximate fallback\.',
          '',
          'g'
        )
      ),
      ''
    ),
    'Corrected on 2026-08-03: removed prior city-center fallback because it was not evidence-based.'
  )
where spaces.status = 'approved'
  and spaces.supporting_note ilike '%Coordinates backfilled on 2026-08-03 from the local location taxonomy city center as a last-resort approximate fallback.%'
  and not exists (
    select 1
    from cleaned_verified_updates
    where cleaned_verified_updates.slug = spaces.slug
  );
