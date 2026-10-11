/**
 * Prints SQL that sets `location_area` on existing entries.
 *
 *   npx vite-node scripts/backfill-location-areas.ts -- rows.json > backfill.sql
 *
 * rows.json is an array of { table, id, city, neighborhood, latitude, longitude }
 * exported from the database. It holds private coordinates: keep it out of the
 * repository and delete it after use. New and edited entries get their area on
 * save, so this only needs to run once per environment.
 */
import console from "node:console";
import { readFile } from "node:fs/promises";
import process from "node:process";

import { resolveLocationArea } from "../app/lib/organizations/location-area-shapes.server";

type Row = {
  city: string | null;
  id: string;
  latitude: number | null;
  longitude: number | null;
  neighborhood: string | null;
  table: "initiatives" | "spaces" | "umbrella_organizations";
};

const tables = ["spaces", "initiatives", "umbrella_organizations"] as const;
const path = process.argv.slice(2).find((arg) => arg !== "--");

if (!path) {
  throw new Error("Pass the path to the exported rows.");
}

const rows = JSON.parse(await readFile(path, "utf8")) as Row[];
const quote = (value: string) => `'${value.replaceAll("'", "''")}'`;

console.log("BEGIN;");

for (const table of tables) {
  const values = rows
    .filter((row) => row.table === table)
    .map((row) => [row.id, resolveLocationArea(row)] as const)
    .filter((entry): entry is readonly [string, string] => entry[1] !== null)
    .map(([id, area]) => `(${quote(id)}::uuid, ${quote(area)})`);

  if (values.length === 0) {
    continue;
  }

  console.log(`ALTER TABLE "public"."${table}" DISABLE TRIGGER "${table}_set_updated_at";`);
  console.log(
    `UPDATE "public"."${table}" AS entry SET "location_area" = area.key FROM (VALUES\n  ${values.join(",\n  ")}\n) AS area(id, key) WHERE entry.id = area.id;`,
  );
  console.log(`ALTER TABLE "public"."${table}" ENABLE TRIGGER "${table}_set_updated_at";`);
}

console.log("COMMIT;");
