# CLAUDE.md

Claude Code should use the tool-agnostic repository instructions in
`AGENTS.md` as the primary source of guidance.

Start there, then follow the linked documents under `docs/ai/`,
`docs/product-specs/`, and `docs/tech-specs/`.

## After every change

Before finishing, format the files you touched with Prettier and fix any
issues it reports:

```bash
npx prettier --write <changed files>   # or: npm run format:check to verify
```

Then run `npm run typecheck` (and `npm run lint` when shared behavior, routing,
SSR, styling, or data access changed).
