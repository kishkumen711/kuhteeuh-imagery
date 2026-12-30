# Repository Guardrails (AGENTS.md)

All contributors and AI coding agents working in `kuhteeuh-imagery` MUST follow these rules:

1. **Respect `ARCHITECTURE.md`**: Place CSS only in `assets/css/`, browser JS ES modules only in `assets/js/`, web-optimized images (`<= 300 KB`) only in `assets/images/`, structured content in `data/`, and tooling/tests in `scripts/`.
2. **Enforce Naming Hygiene**: All new asset, data, script, and route paths must be lowercase kebab-case (`a-z`, `0-9`, `-`). Never commit spaces, uppercase image extensions (`.WEBP`), or RAW files.
3. **Codacy & Security Hygiene**:
   - Never use `innerHTML`, `outerHTML`, `document.write`, `eval`, or `new Function` in browser JS (`assets/js/`). Build dynamic DOM safely with `document.createElement` and `textContent`.
   - Use `const`/`let` (never `var`), strict equality (`===` / `!==`), explicit curly braces, and external links with `rel="noopener noreferrer"`.
   - Keep functions small and single-purpose (low cyclomatic complexity).
4. **Pre-Push Verification Gate**: Run `npm run check` (`lint:arch` + `test`) after every edit and verify zero errors before committing or opening a PR.
