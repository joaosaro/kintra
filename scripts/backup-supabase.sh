#!/usr/bin/env bash
# Backs up the linked (production) Supabase project to a local folder OUTSIDE the repo:
# schema, all data (public + auth + storage metadata), roles, and every Storage file.
# Read-only against Supabase. Needs the Supabase CLI, Docker running, and `supabase login` + `supabase link`.
#
# When run in a terminal it then calls scripts/upload-backup-drive.sh to upload an encrypted copy to Drive.
#
# Usage: scripts/backup-supabase.sh [output-dir]
#   default output-dir: ~/supabase-backups/kintra-YYYY-MM-DD
# The dumps contain real user data: never commit them or put them in a shared folder.
set -euo pipefail
umask 077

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

# Hand off to the encrypted Drive upload. gpg needs a terminal for the passphrase, so only chain it
# when run interactively; otherwise (e.g. run by an agent) print the command for the user to run.
if [ -t 0 ] && [ -t 1 ]; then
  echo
  "$repo_root/scripts/upload-backup-drive.sh" "$out_dir"
else
  echo "Next: upload an encrypted copy to Google Drive by running, in your own terminal:"
  echo "  scripts/upload-backup-drive.sh \"$out_dir\""
fi
