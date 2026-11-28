---
name: "kintrae-full-backup"
description: "Back up everything for Kintrae: Supabase database (roles, schema, data) plus all storage bucket files (images), into a dated folder. Use when asked to back up or export Kintrae data."
---

# Kintrae full backup

Produces one dated folder with the database dump and every storage file. Works on the Supabase free plan. Run it on the user's machine (needs their terminal), never in a shared or cloud sandbox.

## Before starting

Ask the user for, or check they have set in their shell (never paste secrets into chat or commit them):

- `DATABASE_URL`: Session pooler URI, port 5432 (Dashboard -> Connect -> Session pooler), password filled in, special characters URL-encoded, wrapped in single quotes.
- `PROJECT_REF`: the project reference.
- Tools installed: `supabase` CLI, `pg_dump` (PostgreSQL client), and either `aws` CLI or `rclone` for storage.
- For S3 storage download: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` from Dashboard -> Storage -> S3 Connection, plus `SUPABASE_REGION`.

Verify `echo "${DATABASE_URL:0:20}"` prints something. If empty, stop and have the user export it.

## Steps

1. Create the folder: `B="kintrae-backup-$(date +%F-%H%M)"; mkdir -p "$B/storage"`.
2. Database, three files:
   - `supabase db dump --db-url "$DATABASE_URL" -f "$B/roles.sql" --role-only`
   - `supabase db dump --db-url "$DATABASE_URL" -f "$B/schema.sql"`
   - `supabase db dump --db-url "$DATABASE_URL" -f "$B/data.sql" --use-copy --data-only`
3. Single-file copy including auth schema: `pg_dump "$DATABASE_URL" -Fc -f "$B/full.dump"`.
4. List buckets: `psql "$DATABASE_URL" -Atc "select name from storage.buckets"`.
5. For each bucket, download all files:
   `aws s3 sync "s3://$BUCKET" "$B/storage/$BUCKET" --endpoint-url "https://$PROJECT_REF.storage.supabase.co/storage/v1/s3" --region "$SUPABASE_REGION"`
   (Fallback: `supabase storage cp -r ss:///$BUCKET "$B/storage/$BUCKET" --experimental` after `supabase link --project-ref $PROJECT_REF`.)
6. Verify:
   - Files exist and are non-empty: `ls -lh "$B"`.
   - Object count per bucket matches: `select bucket_id, count(*) from storage.objects group by 1` versus `find "$B/storage/<bucket>" -type f | wc -l`.
   - Report any mismatch instead of claiming success.
7. Write `$B/README.txt` with date, project ref, bucket list, file counts and the restore commands below.

## Restore notes (put in README)

- Restore into a NEW project or branch first, never straight over production.
- `psql` the roles, schema and data files in that order, or use `pg_restore` on full.dump.
- Re-upload files with `aws s3 sync ./storage/<bucket> s3://<bucket> ...`.

## Safety rules

- The backup contains user emails and password hashes: do not commit it, do not upload it to chat, keep it on an encrypted disk or private drive.
- Never print or log `DATABASE_URL` or the S3 keys.
- Take the database dump and the storage download close together in time.
- The dashboard's daily backups (paid plans) cover the database only, not files.
