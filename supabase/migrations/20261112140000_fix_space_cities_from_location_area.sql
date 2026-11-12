-- Fix spaces stored as city "Lisbon" whose location_area belongs to another
-- municipality of the Área Metropolitana de Lisboa (Sintra, Cascais, Loures,
-- Oeiras, Mafra, Amadora, Vila Franca de Xira, Odivelas).
--
-- Their neighborhood and location_area agree with the real municipality, so
-- the city column is the wrong field. Only rows whose location_area starts
-- with one of those municipality names are touched; Lisbon's own neighborhoods
-- and any other values are left alone. Bumps the directory version so public
-- discovery caches refresh.

UPDATE "public"."spaces"
SET "city" = split_part("location_area", '|', 1)
WHERE "city" = 'Lisbon'
  AND split_part("location_area", '|', 1) IN (
    'Sintra',
    'Cascais',
    'Loures',
    'Oeiras',
    'Mafra',
    'Amadora',
    'Vila Franca de Xira',
    'Odivelas'
  );

UPDATE "public"."directory_meta" SET "version" = "version" + 1, "updated_at" = pg_catalog.now() WHERE "id";
