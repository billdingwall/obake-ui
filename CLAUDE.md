# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Obake UI is a **Material Design 3 aligned** design system, published as three
independent npm packages from an npm-workspaces monorepo:

| Package | Contents | Depends on |
|---|---|---|
| `@obake-ui/variables` | Sass + CSS variables, themes (light/dark), `@font-face`, Sass functions | — (none) |
| `@obake-ui/utilities` | utility classes (color/space/size/grid/etc.), CSS reset, base element typography | `@obake-ui/variables` |
| `@obake-ui/components` | all component CSS + component mixins | `@obake-ui/variables` |

Brand source of truth: `design/_notes/Brand-*.svg`. Token map: `design/TOKENS.md`.

## Build

Workspaces + Dart Sass (dev dependency). From the repo root:

```
npm install          # links @obake-ui/* into node_modules
npm run build        # builds variables -> utilities -> components (order matters)
npm run build -w @obake-ui/<pkg>   # build one package
```

Cross-package Sass resolves via the **`pkg:` importer** (`@use "pkg:@obake-ui/variables"`),
enabled by `--pkg-importer=node` in each package's build script (reads the
`exports`/`sass` condition). Each package emits `dist/<name>.css` and ships both
`scss/` source and `dist/` CSS.

## Token architecture (3 tiers, `--` prefix, in `@obake-ui/variables`)

1. **Reference** `--ref-*` — theme-agnostic raw palette/scales. SCSS `$ref-*`
   mirrors live in `scss/_ref.scss` (Sass API); the `:root` custom-property
   emission lives in `scss/_css-tokens.scss`.
2. **System** `--sys-*` — semantic M3 roles; the **only** tier with light/dark
   (`:root` + `[data-theme="dark"]`), in `scss/_css-tokens.scss`.
3. **Component** `--comp-*` — co-located on each component's block selector,
   pointing only at `--sys-*`. `_Button.scss` is the canonical example.

`@obake-ui/variables` has **two entrypoints**:
- `scss/_index.scss` — Sass API (`@forward` functions + `$ref`/`$cu`/`$su`/`$tu`
  bridge). Emits **no CSS**. This is what utilities/components `@use`.
- `scss/styles.scss` → `dist/variables.css` — the runtime CSS (`@font-face`,
  `:root` tokens, dark theme). Loaded once in an app, before utilities/components.

## CSS naming (M3 BEM, unprefixed)

Class names are unprefixed; `--` is the token namespace, not a selector prefix.
- Block `.[component]`, Element `.[component]__[element]`, Modifier
  `.[component]--[modifier]`, all kebab-case.
- States: native `:hover`/`:focus-visible`; `.is-[state]` for JS-driven.
- Utilities are `.u-*`.

## Sass conventions (important — `@use`/`@forward`, not `@import`)

- **Every partial `@use`s its own dependencies.** Partials that need tokens/
  functions start with `@use "pkg:@obake-ui/variables" as *;`. Component partials
  that use shared mixins also `@use "mixins" as *;` (relative).
- **CSS bundles use `@use`, Sass APIs use `@forward`.** An index that emits a CSS
  bundle (`utilities/scss/index.scss`, `components/scss/index.scss`) `@use`s each
  partial (emits CSS, namespaces members → no member collisions). `@forward` is
  reserved for re-exporting a Sass API (variables `_index.scss`; the components
  mixin API). Do **not** `@forward` component partials — their internal `$vars`
  collide (e.g. `$form-input-height`).
- Configure responsive variants once: utilities index does
  `@use "pkg:@obake-ui/variables" with ($responsive: true);` as its first line.
- Component color states use `color-mix(in srgb, var(--sys-...), black N%)`
  instead of compile-time `scaleColor()`.

## Adding a component

1. Add `packages/components/scss/_Name.scss`; first line
   `@use "pkg:@obake-ui/variables" as *;` (+ `@use "mixins" as *;` if needed).
2. Define `--comp-name-*` tokens on the `.name` block (pointing at `--sys-*`),
   then reference them.
3. Add `@use "Name";` to `packages/components/scss/index.scss`.

## Status note

Token system, dark mode, and unprefixed BEM are library-wide. Fully runtime-
themeable (custom-property-driven) components: the portfolio-origin set, Divider,
Button, and the color utilities. The remaining teamsnap-origin components resolve
colors through the compile-time `$cu-*` bridge in `@obake-ui/variables`; convert
each to `--comp-*`/`--sys-*` using the `_Button.scss` pattern to make them theme
at runtime.
