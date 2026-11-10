#!/usr/bin/env bash
# Encrypts the latest local Supabase backup and uploads it to the Kintrae Google Drive backup folder,
# then keeps only the two newest backups there (older ones go to the Drive trash).
# Run it in your own terminal: gpg asks for the passphrase (store it in a password manager; without it
# the backup cannot be read). Needs `brew install rclone gnupg` and the one-time rclone setup below.
#
# Usage: scripts/upload-backup-drive.sh [backup-dir]
#   default backup-dir: newest ~/supabase-backups/kintra-* folder (made by scripts/backup-supabase.sh)
# Env:
#   KINTRA_DRIVE_REMOTE  rclone remote name (default: kintra-drive)
#   DRY_RUN=1            upload nothing, delete nothing; print what would happen
#
# One-time rclone setup (`rclone config`): n -> name kintra-drive -> storage "drive" -> leave client id/secret
# empty -> scope 1 (full access) -> root_folder_id 1uvS5IO54HSwCHPgqsuqBLVha8BCfrfqZ -> auto config, sign in
# in the browser. The remote is then locked to that one folder.
set -euo pipefail
umask 077

keep=2
remote="${KINTRA_DRIVE_REMOTE:-kintra-drive}"
repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
backups_root="$HOME/supabase-backups"

command -v rclone >/dev/null || { echo "rclone not found. Run: brew install rclone" >&2; exit 1; }
command -v gpg >/dev/null || { echo "gpg not found. Run: brew install gnupg" >&2; exit 1; }
rclone listremotes | grep -qx "$remote:" ||
  { echo "rclone remote '$remote' not configured. See the setup notes at the top of this script." >&2; exit 1; }

backup_dir="${1:-$(ls -d "$backups_root"/kintra-* 2>/dev/null | sort | tail -n 1)}"
[ -n "$backup_dir" ] && [ -d "$backup_dir" ] || { echo "No backup folder found. Run scripts/backup-supabase.sh first." >&2; exit 1; }
backup_dir="$(cd "$backup_dir" && pwd)"
case "$backup_dir/" in
  "$repo_root"/*) echo "Backup folder must be outside the repo." >&2; exit 1 ;;
esac
[ -s "$backup_dir/data.sql" ] || { echo "$backup_dir has no data.sql; not a complete backup." >&2; exit 1; }

name="$(basename "$backup_dir").tar.gz.gpg"
tmp_dir="$(mktemp -d "$backups_root/.upload-XXXXXX")"
trap 'rm -rf "$tmp_dir"' EXIT
archive="$tmp_dir/$name"

echo "Encrypting $backup_dir -> $name"
# tar goes to a file (not a pipe) so gpg can use the terminal to ask for the passphrase.
tar -C "$(dirname "$backup_dir")" -czf "$tmp_dir/backup.tar.gz" "$(basename "$backup_dir")"
GPG_TTY="$(tty)" gpg --symmetric --cipher-algo AES256 --compress-algo none -o "$archive" "$tmp_dir/backup.tar.gz"
rm -f "$tmp_dir/backup.tar.gz"
local_size="$(stat -f%z "$archive")"

if [ "${DRY_RUN:-}" = "1" ]; then
  echo "[dry run] would upload $name ($local_size bytes) to $remote:"
else
  echo "Uploading to Google Drive..."
  rclone copyto "$archive" "$remote:$name"
  remote_size="$(rclone lsf --format s --files-only --include "$name" "$remote:" | head -n 1)"
  [ "$remote_size" = "$local_size" ] ||
    { echo "Upload verification failed (local $local_size, remote ${remote_size:-missing}). Nothing was deleted." >&2; exit 1; }
  echo "Verified: $name ($local_size bytes) is on Drive."
fi

# Keep the newest $keep backups (names sort by date); only our own backup files are ever touched.
# (the new file is added explicitly so a dry run reports the same result as a real run)
old="$( (rclone lsf --files-only --include 'kintra-*.tar.gz.gpg' "$remote:" || true; echo "$name") | sort -ru | tail -n +$((keep + 1)) )"
if [ -z "$old" ]; then
  echo "Nothing to prune (keeping up to $keep backups)."
else
  while IFS= read -r file; do
    if [ "${DRY_RUN:-}" = "1" ]; then
      echo "[dry run] would move to Drive trash: $file"
    else
      echo "Moving to Drive trash: $file"
      rclone deletefile "$remote:$file"
    fi
  done <<<"$old"
fi

echo "Done. Restore with: gpg -d $name | tar -xz"
