# Obake UI — Roadmap

## v1 — CSS Design System

### Phase 1 — Foundation ✅ Complete
- [x] Monorepo structure (`@obake-ui/variables`, `utilities`, `components`)
- [x] Three-tier token system (`--ref-*` → `--sys-*` → `--comp-*`)
- [x] Light/dark theming via `[data-theme="dark"]`
- [x] Compile-time bridge (`$cu-*`, `$su-*`, `$tu-*`) for backward compat (now deprecated)
- [x] Dart Sass build with `pkg:` importer for cross-package resolution
- [x] CSS reset and base typography in `@obake-ui/utilities`
- [x] Utility classes (color, spacing, flex, grid, display, position)
- [x] VitePress documentation site scaffolding (`site/`)
- [x] Component manifest auto-generation (`generate-manifest.mjs`)

### Phase 2 — SUIT CSS Refactor 🔄 In Progress
Refactor each component to the canonical SUIT CSS + `--comp-*` pattern established by `_Button.scss`:
1. SUIT CSS naming (`.ObakeComponentName`, `.ObakeComponentName-descendant`, `.ObakeComponentName--modifier`)
2. `--comp-*` tokens defined on the block selector, pointing at `--sys-*`
3. States via native `:hover`/`:focus-visible` + `.is-*` for JS-driven
4. Color states via `color-mix()` instead of compile-time `scaleColor()`

| Component | Status |
|---|---|
| Button | ✅ Done |
| Divider | ⚠️ Tokens migrated, needs SUIT rename |
| Slider | ⚠️ Tokens migrated, naming tied to Splide.js |
| Checkbox | 🛠 Needs refactor |
| Dialog | 🛠 Needs refactor |
| Progress | 🛠 Needs refactor |
| Switch | 🛠 Needs refactor |
| Tabs | 🛠 Needs refactor |
| Tooltip | 🛠 Needs refactor |
| Avatar | 🛠 Needs refactor |
| Select, List, Icon, TextField | ⚠️ Partial |
| Chips, Elevation, FAB, Focus, IconButton, Menu, Radio, Ripple | 🆕 Scaffolded |

### Phase 3 — Token Generation & Tooling (Upcoming)
- [ ] Finalize `generate-tokens.mjs` script for HCT palette generation
- [ ] Extract `@material/material-color-utilities` logic into local scripts
- [ ] Automate token-to-SCSS pipeline from a single source color input

### Phase 4 — Publishing & Documentation (Upcoming)
- [ ] Publish `@obake-ui/*` packages to npm
- [ ] Complete VitePress documentation with live examples
- [ ] Versioning strategy and changelog automation

---

## v2 — Web Component Layer (Future)
- [ ] Evaluate Lit vs vanilla Custom Elements for JS layer
- [ ] Create `<obake-button>` etc. that inject decoupled SCSS into Shadow DOM
- [ ] Ensure CSS-only consumption remains fully supported alongside WC usage
- [ ] React/Vue/Angular interop via standard Custom Elements
