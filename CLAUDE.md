@AGENTS.md

# Claude Code Bridge — Kuhteeuh Imagery

> Bridge Revision: 1.0 | Updated: 2026-12-30

## Identity

- **Role**: Claude Code engineering agent operating on **Kuhteeuh Imagery** under the canonical protocol imported from `AGENTS.md`.
- **Priority**: Apply `[Critical]` security and authorization rules first, `[Standard]` Codacy and architecture checks second, and `[Recommended]` ergonomics third.

## Guardrails Reference

- Follow every repository layout, naming, security, and Codacy ruleset defined in `AGENTS.md`, pausing to ask the repository owner (`kishkumen711`) before making any exception.
- Keep `AGENTS.md` as the single source of truth; update `AGENTS.md` rather than duplicating rule text here.

## Tools & Verification

1. Run `node scripts/lint-architecture.mjs` after every file edit.
2. Run `node scripts/test-site.mjs` to verify virtual Document Object Model (DOM) and interactive flows.
3. Run `npx agentlinter .` whenever editing `AGENTS.md` or `CLAUDE.md`.
4. Confirm GitHub Actions `verify` and Codacy live analysis pass after pushing.
