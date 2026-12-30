# Kuhteeuh Imagery

Luxury fine-art Northern California wedding photography website for **Kuhteeuh Imagery** (Napa Valley, Sonoma County, San Francisco Bay Area, Sacramento Valley & destination weddings).

## Design Direction
- **Web / Desktop**: *Atelier Ivory* staggered editorial hero, 8-frame (`3–2–3`) staggered vertical-axis spinning Featured Images gallery with `2×` section-contained hover enlargement, radial neighbor repulsion, sibling depth-of-field blur, subtle ambient floating sway, twinkling fairy dust, and notched shoot-location ribbons.
- **Mobile**: *Golden Veil* pure-photography hero, framed portrait/landscape gallery, 3D tap-to-peel review deck, split inquiry form, and 3-tile auto-sync Instagram strip.
- **Brand Palette**: Warm Ivory (`#fdfbf2`), Deep Burgundy (`#6b3e44`), Charcoal Plum (`#3e3543`), Dusty Blush (`#d4b3b8`), Muted Lavender (`#a898ac`).
- **Studio Admin Portal**: Click the discreet heart (`♥`) in the bottom-right corner of the hero photo to manage the 8 Featured Image slots.

## Local Preview & Guardrails
Serve the root folder with any static HTTP server (so ES modules and `data/*.json` load cleanly):

```bash
npx serve .
```

Run the architecture guardrail and automated DOM test suite before pushing:

```bash
npm run check
```

See [ARCHITECTURE.md](./ARCHITECTURE.md) for folder layout and scaling rules, and [AGENTS.md](./AGENTS.md) for the universal AI coding agent protocol and Codacy guardrails (bridged automatically for Claude Code via [CLAUDE.md](./CLAUDE.md), GitHub Copilot via [.github/copilot-instructions.md](./.github/copilot-instructions.md), and Cursor via [.cursor/rules/codacy-guardrails.mdc](./.cursor/rules/codacy-guardrails.mdc)).
