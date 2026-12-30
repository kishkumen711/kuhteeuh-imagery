# Architecture & Scaling Contract

This document defines the mandatory folder layout, naming conventions, and scaling rules for **Kuhteeuh Imagery**. Automated checks in `scripts/lint-architecture.mjs` and `.github/workflows/ci.yml` enforce these rules on every push and pull request.

## 1. Current Folder Layout

```text
kuhteeuh-imagery/
├── index.html                  # Home entry page (root)
├── assets/
│   ├── css/                    # Design tokens + scoped stylesheets (no CSS outside here)
│   ├── js/                     # Feature-scoped ES modules (no inline <script> in HTML)
│   └── images/                 # Web-optimized WebP assets ONLY (<= 300 KB each; never RAW)
├── data/                       # Editable JSON content (featured-images.json, reviews.json)
├── scripts/                    # Zero-dependency lint guardrails & automated DOM tests
└── .github/workflows/          # CI verification pipeline
```

## 2. How the Structure Scales as Pages & Features Grow

When adding new pages, galleries, or backend integrations, follow these exact conventions so nothing needs to be reorganized later:

- **New Top-Level Pages (Clean URLs)**: Use directory-based routes with an `index.html` inside each folder (e.g., `portfolio/index.html`, `about/index.html`, `investment/index.html`, `contact/index.html`). Servers automatically serve `/portfolio/` without `.html` extensions.
- **Page-Specific Styles & Scripts**: Keep global styles in `assets/css/tokens.css`, `base.css`, and `components.css`. Place styles or scripts unique to a new page in `assets/css/pages/<page>.css` and `assets/js/pages/<page>.js`.
- **Backend / Serverless Endpoints (e.g., Cloudflare Workers / Pages Functions)**: Place API handlers (inquiry email delivery, Instagram Graph API sync, authenticated R2 photo upload for the Admin Portal) in a top-level `functions/api/` or `worker/` directory—never mixed into `assets/js/`.
- **High-Volume Dynamic Photos**: Static core site assets live in `assets/images/` (WebP, `<= 300 KB`). RAW camera archives belong in Google Drive (`Kuhteeuh Imagery/Raw`), optimized web backups in Google Drive (`Kuhteeuh Imagery/Optimized`), and live Admin Portal uploads in cloud object storage (e.g., Cloudflare R2).

## 3. Enforced Naming & Codacy Quality Rules

1. **Lowercase kebab-case only**: All files and folders under `assets/`, `data/`, `scripts/`, and future `pages/` must use lowercase letters, digits, and hyphens (`-`). No spaces or uppercase characters.
2. **Relative paths only**: Never hardcode local disk paths (`C:/...`).
3. **Zero inline `<script>` tags** in HTML and **zero `innerHTML`** assignments in `assets/js/` (prevents DOM XSS findings in Codacy Opengrep/ESLint).
4. **Function & module budgets**: Keep functions `<= 75` lines and cyclomatic complexity `<= 12` (`eslint.config.mjs`), file complexity `<= 20` (Lizard), and each JS/CSS module under `450` lines with `0%` duplication.
5. **Least-privilege CI workflows**: Every `.github/workflows/*.yml` file must declare top-level `permissions: contents: read` (Checkov `CKV2_GHA_1`).
6. **Image size cap**: Every image committed to `assets/images/` must be web-optimized (`<= 300 KB`) and referenced in code or data.
7. **Cross-agent governance**: All AI coding agents (Antigravity, Claude Code, Codex, Copilot, Cursor, Windsurf, Gemini) follow the unified protocol in `AGENTS.md` (bridged via `CLAUDE.md`, `.github/copilot-instructions.md`, and `.cursor/rules/codacy-guardrails.mdc`).
