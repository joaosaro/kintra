#!/usr/bin/env bash
# Runs the @local-supabase E2E tests (owner media, organization claim) against the local Supabase
# stack (`supabase start`).
# Exports the local URL and keys for this run only, so .env / .env.local are untouched.
set -euo pipefail

# Test flows must never send real email (see app/lib/email/email-delivery.ts).
export EMAIL_DELIVERY=disabled

# Prefer the globally installed Supabase CLI over the npm devDependency binary, which npm run puts
# first on PATH and which can be killed by macOS.
supabase_bin="$(PATH="$(echo "$PATH" | tr ':' '\n' | grep -v node_modules/.bin | paste -sd: -)" command -v supabase)"

eval "$("$supabase_bin" status -o env \
  --override-name api.url=VITE_SUPABASE_URL \
  --override-name auth.anon_key=VITE_SUPABASE_PUBLISHABLE_KEY \
  --override-name auth.service_role_key=SUPABASE_SERVICE_ROLE_KEY \
  | grep -E '^(VITE_SUPABASE_URL|VITE_SUPABASE_PUBLISHABLE_KEY|SUPABASE_SERVICE_ROLE_KEY)=' \
  | sed 's/^/export /')"

# Apply any new migrations (e.g. this branch's) to the local database.
"$supabase_bin" migration up --local >/dev/null

exec npx playwright test --grep @local-supabase "$@"
