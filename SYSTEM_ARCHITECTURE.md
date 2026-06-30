# Obake UI — System Architecture

Obake UI is a **Material Design 3 aligned** CSS/SCSS design system, distributed
as three independently versioned npm packages from a single npm-workspaces
monorepo. This document describes the whole system: its layout, the packages and
their scopes, how they depend on each other, and how the build compiles SCSS
across the workspaces.

## Monorepo structure

```
obake-ui/
├── package.json              # private root: npm workspaces + build orchestration
├── packages/
│   ├── variables/            # @obake-ui/variables   — tokens, themes, fonts, Sass API
│   ├── utilities/            # @obake-ui/utilities   — utility classes, reset, base type
│   └── components/           # @obake-ui/components  — component CSS + manifest
├── apps/
│   └── docs/                 # @obake-ui/docs        — VitePress showcase (private)
├── design/                   # brand source of truth (Brand-*.svg) + TOKENS.md
├── SYSTEM_ARCHITECTURE.md    # this document
└── CLAUDE.md                 # contributor / agent guidance
```

Workspaces are declared in the root `package.json` (`"workspaces": ["packages/*",
"apps/*"]`). `npm install` at the root symlinks every `@obake-ui/*` package into
`node_modules`, which is what lets one package `@use` another by its published
name during local development.

## The three packages

### `@obake-ui/variables` — the foundation (no dependencies)

Owns **every variable in the system** plus the Sass authoring API. It is the only
package with no dependencies. It exposes **two entrypoints** with very different
jobs:

| Entrypoint | Kind | Emits | Consumed by |
|---|---|---|---|
| `scss/_index.scss` | Sass API | **No CSS** — `@forward`s functions + `$ref/$cu/$su/$tu` variables | `utilities` & `components` at compile time, via `@use "pkg:@obake-ui/variables"` |
| `scss/styles.scss` → `dist/variables.css` | Runtime CSS | `@font-face`, `:root` custom properties, `[data-theme="dark"]` | the app, loaded once in the browser |

The split matters: consumers `@use` the **silent** Sass API to read tokens and
call functions (`scaleColor`, `scaleGrid`, `scaleFont`) **without** re-emitting
the `:root` block. The `:root` custom properties are emitted exactly once, by the
CSS bundle.

**Three token tiers** (`--` prefixed; full map in `design/TOKENS.md`):
1. **Reference** `--ref-*` — theme-agnostic raw palette and scales.
2. **System** `--sys-*` — semantic M3 roles; the **only** tier with light/dark.
3. **Component** `--comp-*` — defined per component (in the components package),
   pointing only at `--sys-*`.

### `@obake-ui/utilities` — atomic helpers (depends on variables)

Utility classes (`.u-color-*`, `.u-space*`, `.u-pad*`, `.u-size*`, flex/display/
position helpers), the **grid** (`.grid`/`.grid__cell`), the **CSS reset**, and
**base element typography** (`body`, `h1–h6`, `a`). Color utilities reference
`--sys-*` directly so they follow the active theme; spacing/size utilities use the
`$su-*` Sass variables from `variables`. Responsive variants are switched on by
configuring the module: `@use "pkg:@obake-ui/variables" with ($responsive: true)`.

### `@obake-ui/components` — component CSS (depends on variables)

All ~30 component partials (unprefixed BEM: `.button`, `.button__icon`,
`.button--outlined`), the shared component **mixins** (`clear`, `ss-pika`,
`liner-gradient`), and the `ss-pika` icon glyph classes. Each component defines
its `--comp-*` tokens on its block selector. This package also hosts the
**component manifest** (`manifest.json`) — see [Component manifest](#component-manifest).

## Dependency flow

```
            ┌─────────────────────────┐
            │   @obake-ui/variables   │   (no dependencies)
            │  tokens · themes · fonts │
            │  Sass functions + vars   │
            └────────────┬────────────┘
                  ┌───────┴───────┐
                  ▼               ▼
   ┌─────────────────────┐  ┌──────────────────────┐
   │ @obake-ui/utilities │  │ @obake-ui/components  │
   │  depends: variables │  │  depends: variables   │
   └─────────────────────┘  └──────────────────────┘
                  ▲               ▲
                  └───────┬───────┘
                          │  imported together (CSS load order)
                   ┌──────────────┐
                   │ apps/docs +  │
                   │ any consumer │
                   └──────────────┘
```

> **Note on `components` ↔ `utilities`:** there is **no** dependency edge between
> them. Components consume **variables only** — their SCSS uses tokens, functions
> and mixins, never the `.u-*` utility classes (utilities are app-level helpers
> applied in markup, not inside component CSS). Both `utilities` and `components`
> sit at the same level, each depending solely on `variables`.

**Runtime CSS load order** in an app is therefore:

```css
@import "@obake-ui/variables/styles";   /* 1. tokens + themes + fonts (defines --ref/--sys) */
@import "@obake-ui/utilities/styles";   /* 2. reset, base type, utilities  */
@import "@obake-ui/components/styles";   /* 3. components                    */
```

Variables must load first because everything else references its custom
properties at runtime.

## Build system

Dart Sass is the only build tool (a root dev dependency). Each package has its own
`build` script; the root orchestrates them **in dependency order**:

```jsonc
// root package.json
"scripts": {
  "build": "npm run build -w @obake-ui/variables && npm run build -w @obake-ui/utilities && npm run build -w @obake-ui/components"
}
```

Per-package build commands:

| Package | Command | Notes |
|---|---|---|
| variables | `sass scss/styles.scss:dist/variables.css` | self-contained CSS; no cross-package imports |
| utilities | `sass scss/index.scss:dist/utilities.css --pkg-importer=node` | resolves `pkg:@obake-ui/variables` |
| components | `sass scss/index.scss:dist/components.css --pkg-importer=node` | resolves `pkg:@obake-ui/variables` |

Key mechanics:

- **`pkg:` importer.** Cross-package Sass uses `@use "pkg:@obake-ui/variables"`.
  The `--pkg-importer=node` flag makes Dart Sass resolve that specifier through
  the package's `exports`/`sass` condition (→ `scss/_index.scss`), via the
  workspace symlink in `node_modules`. Build `variables` first so the others
  resolve it.
- **`@use` vs `@forward`.** Each partial `@use`s its own dependencies (no global
  scope). A package's **CSS-bundle index `@use`s** every partial — this emits
  their CSS and namespaces their members, avoiding member collisions (e.g.
  `$form-input-height` in both Input and InputGroup). `@forward` is reserved for
  re-exporting a **Sass API** (the variables `_index.scss`; the components mixin
  API).
- **Dual output.** Every package ships compiled `dist/*.css` (for plain-CSS
  consumers) **and** its `scss/` sources (for Sass consumers who want to
  `@use`/configure it).

Run `npm run build` from the root; output lands in each package's `dist/`.

## Component manifest

`packages/components/manifest.json` is the machine-readable single source of truth
for the component catalog. Objective fields (`blocks`, `variants`, token
`dependencies`) are auto-derived from the SCSS by
`packages/components/scripts/generate-manifest.mjs`; human fields (`description`,
`status`) are preserved across regenerations.

```
npm run manifest -w @obake-ui/components   # regenerate after adding/changing a component
```

The VitePress showcase (`apps/docs/`) imports this manifest to render the
component catalog, so the published docs always reflect the manifest's current
state. See the per-package READMEs and `CLAUDE.md` for contributor workflow.
