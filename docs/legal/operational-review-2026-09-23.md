# Compliance operational review - 2026-09-23

Status: engineering review complete; controller exercises open

## Evidence produced

- Verified the production Supabase project is hosted in `eu-west-1`.
- Reviewed production role assignments by count: one administrator, zero
  curators, and three members. No access was changed during this review.
- Applied the legal workflow, retention, rate-limit, anonymous-RPC grant, and
  compliance foreign-key index migrations to production.
- Confirmed the daily `kintrae-retention-daily` pg_cron schedule exists. Each
  run stores aggregate deletion counts in `private.retention_runs` without
  copying deleted personal data.
- Re-ran Supabase security and performance advisors. Anonymous execution was
  removed from legacy privileged RPCs. Authenticated privileged RPCs remain
  intentional and enforce role or ownership checks internally.
- Kept `public_directory_entries` as an explicit non-personal projection. The
  Supabase advisor flags its definer behavior; converting it to invoker rights
  would require broader base-table grants and was rejected as a privacy
  regression.

## Open launch evidence

- Run a breach tabletop with the controller, security owner, privacy owner, and
  communications owner; record the notification-threshold decision and actions.
- Restore a current backup into a non-production project, verify integrity and
  deletion-marker replay, then destroy the test project.
- Enable leaked-password protection if password authentication is enabled. The
  current product uses Google OAuth only.
- Download the executed Resend DPA, complete/accept the Supabase DPA processing
  details, and record the production hosting/log plan settings.
