#!/usr/bin/env bash
# Backs up the linked (production) Supabase project to a local folder OUTSIDE the repo:
# schema, all data (public + auth + storage metadata), roles, and every Storage file.
# Read-only against Supabase. Needs the Supabase CLI, Docker running, and `supabase login` + `supabase link`.
# At the end it uploads an archive of the backup to Google Drive through an rclone *crypt* remote,
# so the file is encrypted before it leaves this machine.
#
# Usage: scripts/backup-supabase.sh [--local-only] [output-dir]
#   default output-dir: ~/supabase-backups/kintra-YYYY-MM-DD
#   --local-only        skip the Google Drive upload
#   BACKUP_REMOTE       rclone crypt remote to upload to (default: kintra-backup-crypt)
# The dumps contain real user data: never commit them or upload them unencrypted.
set -euo pipefail
umask 077

upload=1
if [ "${1:-}" = "--local-only" ]; then
  upload=0
  shift
fi
remote="${BACKUP_REMOTE:-kintra-backup-crypt}"

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
out_dir="${1:-$HOME/supabase-backups/kintra-$(date +%F)}"
mkdir -p "$out_dir"
out_dir="$(cd "$out_dir" && pwd)"

case "$out_dir/" in
  "$repo_root"/*)
    echo "Refusing to write backups inside the repo ($out_dir). Choose a folder outside it." >&2
    exit 1
    ;;
esac

# Check the upload target before the slow dump, and only ever upload to an encrypting remote.
if [ "$upload" = 1 ]; then
  command -v rclone >/dev/null || { echo "rclone is not installed (brew install rclone), or pass --local-only." >&2; exit 1; }
  remote_type="$(rclone listremotes --long | awk -v r="$remote:" '$1 == r {print $2}')"
  if [ "$remote_type" != "crypt" ]; then
    echo "rclone remote '$remote' is ${remote_type:-missing}, not a crypt remote. Refusing to upload unencrypted user data." >&2
    echo "Set one up with 'rclone config' (type crypt, wrapping the Drive remote), or pass --local-only." >&2
    exit 1
  fi
fi

if ! docker info >/dev/null 2>&1; then
  echo "Docker is not running. Start Docker Desktop first (the CLI runs pg_dump in a container)." >&2
  exit 1
fi

# Run from the repo root so the CLI finds the linked project; always pass absolute output paths.
cd "$repo_root"
dump() {
  local file="$1"
  shift
  echo "-> $file"
  supabase db dump --remote "$@" -f "$out_dir/$file"
  [ -s "$out_dir/$file" ] || { echo "Backup failed: $file is empty." >&2; exit 1; }
}

dump schema.sql
dump data.sql --data-only --use-copy
dump roles.sql --role-only

echo "-> storage/"
mkdir -p "$out_dir/storage"
buckets="$(supabase --experimental storage ls ss:/// --remote 2>/dev/null |
  node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=s.split("\n").find(l=>l.startsWith("{"));JSON.parse(j).paths.forEach(p=>console.log(p.replace(/\/$/,"")))})')"
for bucket in $buckets; do
  supabase --experimental storage cp -r "ss:///$bucket" "$out_dir/storage/$bucket" --remote >/dev/null 2>&1
done

chmod -R go-rwx "$out_dir"

{
  echo "Kintrae Supabase backup, $(date -u +%FT%TZ)"
  echo "Project: $(cat supabase/.temp/project-ref 2>/dev/null || echo unknown)"
  echo
  (cd "$out_dir" && ls -l ./*.sql | awk '{print $5, $9}')
  for bucket in $buckets; do
    echo "storage/$bucket: $(find "$out_dir/storage/$bucket" -type f | wc -l | tr -d ' ') files"
  done
} | tee "$out_dir/MANIFEST.txt"

echo
echo "Done: $out_dir"

if [ "$upload" = 1 ]; then
  archive="$(dirname "$out_dir")/$(basename "$out_dir").tar.gz"
  echo "-> $remote:$(basename "$archive")"
  tar -czf "$archive" -C "$(dirname "$out_dir")" "$(basename "$out_dir")"
  rclone copyto "$archive" "$remote:$(basename "$archive")"
  rclone check --one-way --size-only "$(dirname "$archive")" "$remote:" --include "/$(basename "$archive")" >/dev/null 2>&1 ||
    { echo "Upload check failed: $archive did not reach $remote." >&2; exit 1; }
  rm -f "$archive"
  echo "Uploaded (encrypted) to $remote:$(basename "$archive")"
else
  echo "Skipped upload (--local-only). Copy this folder to a second encrypted location: it contains real user data."
fi
