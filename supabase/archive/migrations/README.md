# Archived migrations

These are the migrations applied to production before 2026-10-07. Their recorded
history had drifted from the production database, so they were replaced by a
single baseline, `supabase/migrations/20261007160000_baseline.sql`, generated
from the production schema with `supabase db dump --linked`.

They are kept for history and for the tests in `tests/migrations/`, which check
security properties of specific migrations. The Supabase CLI does not read this
folder.
