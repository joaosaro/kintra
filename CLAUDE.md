# CLAUDE.md

Claude Code should use the tool-agnostic repository instructions in
`AGENTS.md` as the primary source of guidance.

Start there, then follow the linked documents under `docs/ai/`,
`docs/product-specs/`, and `docs/tech-specs/`.

## After every change

A project hook (`.claude/hooks/format-edited-file.sh`) runs ESLint fixes and
Prettier on every file you edit. When it reports ESLint errors it could not
fix, fix them before moving on; don't disable the rule.

Before finishing, run `npm run typecheck` (and `npm run lint` when shared
behavior, routing, SSR, styling, or data access changed). CI runs format, lint
(zero warnings), typecheck, and unit tests on every PR.
