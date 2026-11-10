---
name: backup-supabase
description: Back up the production Supabase project (schema, all data including auth users, roles, and Storage files) to a local folder outside the repo, then upload an encrypted copy to Google Drive. Use when the user asks for a Supabase/database backup, a snapshot before a risky migration or release, or "download all the data".
---

# Back up Supabase

Runs `scripts/backup-supabase.sh`, which dumps the linked project with the Supabase CLI and, at the end, uploads an encrypted archive to Google Drive with rclone. It is read-only against Supabase.

## Steps

1. Preconditions: Supabase CLI installed, `supabase login` done, project linked (`supabase/.temp/project-ref` exists), and **Docker running** (the CLI runs `pg_dump` in a container). If Docker is down, tell the user to start Docker Desktop instead of working around it.
   For the upload: `rclone` installed and a **crypt** remote named `kintra-backup-crypt` (override with `BACKUP_REMOTE`) wrapping the `kintra-drive` Drive remote. The script checks this before dumping and refuses a non-crypt remote. If it is missing, ask the user to run `rclone config` themselves (new remote, type `crypt`, remote `kintra-drive:kintra-backups`, generate passwords) and store the crypt passwords in their password manager: without them the Drive copy cannot be decrypted. Never create the remote or handle the passwords yourself.
2. Run it (default output `~/supabase-backups/kintra-YYYY-MM-DD`, always outside the repo):

   ```bash
   scripts/backup-supabase.sh
   ```

   Pass a different folder as the last argument if the user asks. The script refuses any path inside the repo. Add `--local-only` (first argument) only if the user asks to skip the upload.

3. Read the printed `MANIFEST.txt`. Expect `schema.sql`, `data.sql` (public, auth, and storage metadata), `roles.sql`, and `storage/<bucket>/` files. Sanity check: the number of Storage files should match the `storage.objects` row count in `data.sql`.
4. Confirm the script printed `Uploaded (encrypted) to kintra-backup-crypt:kintra-YYYY-MM-DD.tar.gz`. The script verifies the size on Drive and deletes the local archive (the unpacked folder stays).
5. Report the folder, file sizes, storage file count, and the uploaded file name. If `--local-only` was used, remind the user to copy the folder to a second encrypted location.

## Rules

- **Never commit or paste the backup, and upload it only through the script's crypt remote.** It holds real emails, sessions, and member photos. Do not copy it to Drive any other way (no Google Drive connector, no plain `kintra-drive` remote). Do not print file contents or row data; counts and sizes only.
- Do not ask for or handle the database password. The CLI authenticates through `supabase login`; if it prompts, the user types it in their own terminal.
- `git status` must stay clean afterwards. If dump files appear in the repo, move them out immediately.

## What the backup does not include

Auth provider settings (Google OAuth client id and secret, redirect URLs, email templates), SMTP/Resend config, API keys, `.env` and Vercel env vars, and project settings (region, compute). These must be recorded separately in a password manager.

## Restoring (not yet tested end to end)

If restoring from Drive, first fetch and decrypt the archive with `rclone copy kintra-backup-crypt:kintra-YYYY-MM-DD.tar.gz .` (needs the crypt passwords) and unpack it. Then create a new Supabase project, apply `roles.sql`, `schema.sql`, then `data.sql` (e.g. `psql "$DB_URL" -f ...`), then re-upload `storage/<bucket>` with `supabase --experimental storage cp -r`. Offer to rehearse this against a local Supabase (`supabase start`) before relying on it, and fix this section with whatever that turns up.
