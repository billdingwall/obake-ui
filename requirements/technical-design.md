# Obake UI — Technical Design

## 1. Architecture Overview

Obake UI is a CSS/SCSS design system distributed as three npm packages from a monorepo.

```
obake-ui/
├── package.json              # private root: npm workspaces + build orchestration
├── packages/
│   ├── variables/            # @obake-ui/variables — tokens, themes, fonts, Sass API
│   ├── utilities/            # @obake-ui/utilities — utility classes, reset, base type
│   └── components/           # @obake-ui/components — component CSS + manifest
├── site/                     # VitePress documentation (private workspace)
├── requirements/             # project docs, brand assets, roadmap
└── CLAUDE.md                 # AI agent guidance
```

### Package dependency graph

```
            ┌─────────────────────────┐
            │   @obake-ui/variables   │  (no dependencies)
            └────────────┬────────────┘
                  ┌───────┴───────┐
                  ▼               ▼
   ┌─────────────────────┐  ┌──────────────────────┐
   │ @obake-ui/utilities │  │ @obake-ui/components │
   └─────────────────────┘  └──────────────────────┘
```

> Components and utilities sit at the same level. Components never `@use` utility classes.

### Runtime CSS load order

```css
@import "@obake-ui/variables/styles";   /* 1. tokens + themes + fonts */
@import "@obake-ui/utilities/styles";   /* 2. reset, base type, utilities */
@import "@obake-ui/components/styles";  /* 3. components */
```

## 2. Build System

Dart Sass is the only build tool (`sass` as a root devDependency). The root `package.json` orchestrates builds **in dependency order**:

```sh
npm run build   # variables → utilities → components
```

| Package | Build command | Notes |
|---|---|---|
| variables | `sass scss/styles.scss:dist/variables.css --no-source-map --load-path=../../node_modules` | Self-contained; no cross-package imports |
| utilities | `sass scss/index.scss:dist/utilities.css --pkg-importer=node --no-source-map` | Resolves `pkg:@obake-ui/variables` |
| components | `sass scss/index.scss:dist/components.css --pkg-importer=node --no-source-map` | Resolves `pkg:@obake-ui/variables` |

**Key mechanics:**
- **`pkg:` importer:** `@use "pkg:@obake-ui/variables"` resolves via the workspace symlink + the `exports.sass` condition in `package.json`.
- **`@use` vs `@forward`:** Bundle indexes `@use` partials (emits CSS, namespaces members). `@forward` is only for re-exporting Sass APIs.
- **Dual output:** Each package ships `dist/*.css` (for plain-CSS consumers) and `scss/` source (for Sass consumers).

## 3. `@obake-ui/variables` — Token Architecture

### Two entrypoints

| Entrypoint | Kind | Emits CSS? | Purpose |
|---|---|---|---|
| `scss/_index.scss` | Sass API | No | `@forward`s functions, `$ref-*`/`$cu-*`/`$su-*`/`$tu-*` bridge variables |
| `scss/styles.scss` → `dist/variables.css` | Runtime CSS | Yes | `@font-face`, `:root` custom properties, `[data-theme="dark"]` |

### Three token tiers

Pipeline: **raw value → `--ref-*` → `--sys-*` → `--comp-*`**

| Tier | Prefix | Theme-aware? | Rule |
|---|---|---|---|
| Reference | `--ref-*` | No | Raw palette/scales. Never points at another token. |
| System | `--sys-*` | Yes (light/dark) | Semantic M3 roles. Always points at `--ref-*`. |
| Component | `--comp-*` | Inherited | Scoped per component. Always points at `--sys-*`. |

### Compile-time bridge (`$cu-*` / `$su-*` / `$tu-*`)

The compile-time bridge (`$cu-primary`, `$su-medium`, `$tu-base-fontSize`) in `_sys-config.scss` is **deprecated**. It exists only to keep unrefactored components compiling. All code must use `var(--sys-*)` / `var(--comp-*)`.

### Token generation

`@obake-ui/variables` includes a `generate-tokens.mjs` script and a devDependency on `@material/material-color-utilities` for HCT color space conversions. Output: `scss/_color-tokens-generated.scss`.

### Token mapping tables

#### Color
| Raw value | `--ref-*` | `--sys-*` (light) | `--sys-*` (dark) | Example `--comp-*` |
|---|---|---|---|---|
| `#28B1CC` | `palette-blue-500` | `color-primary` | → blue-300 | `button-container-color` |
| `#006A80` | `palette-blue-700` | `color-primary-hover` | → blue-500 | `button-container-color-hover` |
| `#F7F9FA` | `palette-blue-50` | `color-primary-container` | → blue-700 | — |
| `#1B2426` | `palette-blue-900` | `color-on-primary-container` | `color-surface-container` | — |
| `#FFFFFF` | `palette-neutral-0` | `color-surface` | `color-on-primary` → blue-900 | `button-label-color` |
| `#090A0A` | `palette-neutral-1000` | `color-on-surface` | `color-surface` | — |
| `#29CC29` | `palette-green-500` | `color-secondary` / `color-success` | → green-300 | — |
| `#9629CC` | `palette-purple-500` | `color-tertiary` | → purple-300 | — |
| `#E26362` | `palette-red-500` | `color-error` | (same) | `button-container-color` (`--error`) |
| `#FF8F00` | `palette-orange-500` | `color-warning` | (same) | — |

#### Typography
| Source | Tier 1 | Tier 2 |
|---|---|---|
| Antonio (display) | `typeface-brand` | `typescale-display/headline/title-font` |
| Helvetica (body) | `typeface-plain` | `typescale-body/label-font` |
| 11–84px (perfect fourth 1.333) | `font-size-100…800` | `typescale-*-size` |

#### Spacing / Shape / Motion
| Source | Tier 1 | Tier 2 |
|---|---|---|
| 0–80px (8px grid) | `spacing-0…80` | `spacing-none…huge` |
| Radii 0/2/4/8/full | `shape-none…full` | `shape-none…full` |
| 250ms / 750ms | `duration-short/long` | `motion-duration-short/long` |

### Deprecated property mapping

| Old `--sys-*` | New `--sys-*` |
|---|---|
| `color-background` | `color-surface` |
| `color-text` | `color-on-surface` |
| `color-text-muted` | `color-on-surface-variant` |
| `color-border` | `color-outline-strong` |

## 4. `@obake-ui/components` — Refactor Status

All components are being refactored to SUIT CSS naming + `--comp-*` tokens. Current status per component:

| Component | Refactor Status | Current Naming | Tokens |
|---|---|---|---|
| Button | ✅ Complete | `.ObakeButton`, `.ObakeButton-icon`, `.ObakeButton--filled` | `--comp-button-*` → `--sys-*` |
| Divider | ⚠️ Tokens only | `.divider` (needs SUIT rename) | `var(--sys-*)` (runtime) |
| Slider | ⚠️ Tokens only | `.splide__*` / `.slider__*` (3rd-party) | `var(--sys-*)` (runtime) |
| Checkbox | 🛠 Needs refactor | `.checkbox`, `.checkbox__input` | `$cu-*` (deprecated) |
| Dialog | 🛠 Needs refactor | `.modal`, `.modal__content` | `$cu-*` (deprecated) |
| Progress | 🛠 Needs refactor | `.progress-bar`, `.radial-progress` | `$cu-*` (deprecated) |
| Switch | 🛠 Needs refactor | `.toggle`, `.toggle__input` | `$cu-*` (deprecated) |
| Tabs | 🛠 Needs refactor | `.tabs`, `.tabs__header-item` | `$cu-*` (deprecated) |
| Tooltip | 🛠 Needs refactor | `.tooltip`, `.tooltip--text` | `$cu-*` (deprecated) |
| Avatar | 🛠 Needs refactor | `.avatar`, `.avatar--sm` | `$su-*` (deprecated) |
| Select, List, Icon, TextField | ⚠️ Partial | Various | Mixed |
| Chips, Elevation, FAB, Focus, IconButton, Menu, Radio, Ripple | 🆕 Scaffolded | TBD | TBD |

### Component manifest

`packages/components/manifest.json` is auto-generated by `scripts/generate-manifest.mjs`. It catalogs blocks, variants, and token dependencies from the SCSS source.

```sh
npm run manifest -w @obake-ui/components
```

The VitePress site imports this manifest to render the component catalog.

## 5. Material Web Reference Manifest

The following `@material/web` components serve as the M3 specification reference for Obake UI implementations:

**Buttons:** Elevated, Filled, Filled Tonal, Outlined, Text · **Checkbox** · **Chips:** Assist, Filter, Input, Suggestion · **Dialog** · **Divider** · **Elevation** · **FAB:** Standard, Branded · **Focus Ring** · **Icon** · **Icon Buttons:** Standard, Filled, Filled Tonal, Outlined · **Lists:** List, List Item · **Menus:** Menu, Menu Item, Sub-menu · **Progress:** Circular, Linear · **Radio** · **Ripple** · **Select:** Filled, Outlined, Option · **Slider** · **Switch** · **Tabs:** Container, Primary, Secondary · **Text Fields:** Filled, Outlined

**Custom Obake Extensions** (not in M3 spec): Avatar, Tooltip.
