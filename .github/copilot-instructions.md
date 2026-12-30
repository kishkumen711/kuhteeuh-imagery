# GitHub Copilot Instructions

Follow the universal AI coding agent protocol in `AGENTS.md` for every change in `kuhteeuh-imagery`:

- Respect the folder layout (`assets/css/`, `assets/js/`, `assets/images/` WebP `<= 300 KB`, `data/`, `scripts/`).
- Adhere to all active Codacy guardrails: ESLint 9 (`eslint.config.mjs`, functions `<= 75` lines, complexity `<= 12`), Stylelint (`.stylelintrc.json`), zero `innerHTML`/XSS, `Map` over dynamic `delete`, and explicit `permissions: contents: read` on GitHub Actions workflows.
- Run `npm run check` (`node scripts/lint-architecture.mjs && node scripts/test-site.mjs`) after every edit before proposing or committing changes.
