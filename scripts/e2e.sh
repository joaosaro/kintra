#!/usr/bin/env bash
# Runs all E2E tests: the public suite against the project in .env, then the @local-supabase tests against
# the local Supabase stack when one is running (`supabase start`). Extra arguments go straight to
# Playwright and skip the owner step.
set -euo pipefail

# Test flows must never send real email (see app/lib/email/email-delivery.ts).
export EMAIL_DELIVERY=disabled

if [[ $# -gt 0 ]]; then
  exec npx playwright test "$@"
fi

# The @local-supabase tests run in their own pass below, against the local stack.
npx playwright test --grep-invert @local-supabase

# Any HTTP response means the local stack is up; no response means it is not running.
if curl -s -o /dev/null --max-time 2 http://127.0.0.1:54321/auth/v1/health; then
  scripts/e2e-local-supabase.sh
else
  echo "Skipping @local-supabase E2E: local Supabase is not running (supabase start)."
fi
