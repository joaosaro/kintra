---
name: backup-supabase
description: Back up the production Supabase project (schema, all data including auth users, roles, and Storage files) to a local folder outside the repo. Use when the user asks for a Supabase/database backup, a snapshot before a risky migration or release, or "download all the data".
---

# Back up Supabase

Runs `scripts/backup-supabase.sh`, which dumps the linked project with the Supabase CLI. It is read-only against Supabase.

## Steps

1. Preconditions: Supabase CLI installed, `supabase login` done, project linked (`supabase/.temp/project-ref` exists), and **Docker running** (the CLI runs `pg_dump` in a container). If Docker is down, tell the user to start Docker Desktop instead of working around it.
2. Run it (default output `~/supabase-backups/kintra-YYYY-MM-DD`, always outside the repo):

   ```bash
   scripts/backup-supabase.sh
   ```

   Pass a different folder as the first argument if the user asks. The script refuses any path inside the repo.

3. Read the printed `MANIFEST.txt`. Expect `schema.sql`, `data.sql` (public, auth, and storage metadata), `roles.sql`, and `storage/<bucket>/` files. Sanity check: the number of Storage files should match the `storage.objects` row count in `data.sql`.
4. Report the folder, file sizes, and storage file count. Remind the user to copy the folder to a second encrypted location.

## Rules

- **Never commit, paste, or upload the backup.** It holds real emails, sessions, and member photos. Do not print file contents or row data; counts and sizes only.
- Do not ask for or handle the database password. The CLI authenticates through `supabase login`; if it prompts, the user types it in their own terminal.
- `git status` must stay clean afterwards. If dump files appear in the repo, move them out immediately.

## What the backup does not include

Auth provider settings (Google OAuth client id and secret, redirect URLs, email templates), SMTP/Resend config, API keys, `.env` and Vercel env vars, and project settings (region, compute). These must be recorded separately in a password manager.

## Restoring (not yet tested end to end)

Create a new Supabase project, apply `roles.sql`, `schema.sql`, then `data.sql` (e.g. `psql "$DB_URL" -f ...`), then re-upload `storage/<bucket>` with `supabase --experimental storage cp -r`. Offer to rehearse this against a local Supabase (`supabase start`) before relying on it, and fix this section with whatever that turns up.
