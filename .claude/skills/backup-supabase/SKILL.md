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
4. Report the folder, file sizes, and storage file count.
5. Finish with the Drive upload (below): the script prints the exact `scripts/upload-backup-drive.sh` command for the backup it just made. Give the user that command to run in their own terminal. Do not run it yourself. (When the user runs `scripts/backup-supabase.sh` in their own terminal, it chains into the upload automatically.)

## Upload to Google Drive (encrypted, keeps 2)

`scripts/upload-backup-drive.sh` tars the newest `~/supabase-backups/kintra-*` folder, encrypts it with `gpg` (AES256, passphrase), uploads it to the Kintrae Drive backup folder via `rclone`, verifies the size, then moves everything but the two newest `kintra-*.tar.gz.gpg` files to the Drive trash. It never touches other files in that folder.

- **The user must run it in their own terminal**, because `gpg` asks for the passphrase. Never ask for, store, or pass the passphrase. Give them the command: `scripts/upload-backup-drive.sh`
- First time only: `brew install rclone gnupg`, then the `rclone config` steps in the script header (remote `kintra-drive`, scope full access, root folder id of the backup folder). If the script says the remote is missing, point them to that header.
- `DRY_RUN=1 scripts/upload-backup-drive.sh` shows what would be uploaded and trashed.
- The passphrase belongs in a password manager. Without it the Drive copy is unreadable.
- Restore from Drive: download the file, then `gpg -d kintra-YYYY-MM-DD.tar.gz.gpg | tar -xz`.

## Rules

- **Never commit, paste, or upload the backup** except through the encrypted Drive script above. It holds real emails, sessions, and member photos. Do not print file contents or row data; counts and sizes only.
- Do not ask for or handle the database password. The CLI authenticates through `supabase login`; if it prompts, the user types it in their own terminal.
- `git status` must stay clean afterwards. If dump files appear in the repo, move them out immediately.

## What the backup does not include

Auth provider settings (Google OAuth client id and secret, redirect URLs, email templates), SMTP/Resend config, API keys, `.env` and Vercel env vars, and project settings (region, compute). These must be recorded separately in a password manager.

## Restoring (not yet tested end to end)

If restoring from Drive, first download the newest `kintra-YYYY-MM-DD.tar.gz.gpg` from the backup folder and unpack it with `gpg -d kintra-YYYY-MM-DD.tar.gz.gpg | tar -xz` (needs the passphrase). Then create a new Supabase project, apply `roles.sql`, `schema.sql`, then `data.sql` (e.g. `psql "$DB_URL" -f ...`), then re-upload `storage/<bucket>` with `supabase --experimental storage cp -r`. Offer to rehearse this against a local Supabase (`supabase start`) before relying on it, and fix this section with whatever that turns up.
