# CLAUDE.md — AI Agent Instructions

This file provides strict guidance for AI agents working in the Obake UI repository.

## Project Context
Obake UI is a **CSS/SCSS design system** distributed as three npm packages from a monorepo. It uses SUIT CSS naming conventions and a three-tier custom property token system (`--ref-*` → `--sys-*` → `--comp-*`). Web Components are a v2 initiative.

## Build Commands

```sh
npm install                              # link workspaces
npm run build                            # build all (variables → utilities → components)
npm run build -w @obake-ui/<pkg>         # build one package
npm run manifest -w @obake-ui/components # regenerate component manifest
npm run docs:dev                         # run VitePress locally
```

Build order matters: variables must build before utilities and components.

## Coding Conventions

### SCSS Rules
- **Always** `@use`, never `@import`.
- Partials start with `@use "pkg:@obake-ui/variables" as *;`.
- Compile with Dart Sass using `--pkg-importer=node`.

### Component CSS — Target Pattern (SUIT CSS)
All **new and refactored** components must follow the `_Button.scss` canonical pattern:

```scss
@use "pkg:@obake-ui/variables" as *;

.ObakeComponentName {
  // --comp-* tokens on the block, pointing at --sys-*
  --comp-componentname-property: var(--sys-*);

  // Styles consume --comp-* tokens
  background: var(--comp-componentname-property);
}

.ObakeComponentName-descendant { }
.ObakeComponentName--modifier { }
```

**Naming rules:**
- Block: `.ObakeComponentName` (PascalCase, prefixed with `Obake`)
- Descendant: `.ObakeComponentName-descendantName`
- Modifier: `.ObakeComponentName--modifierName`
- State: `.is-stateName` (e.g., `.is-active`, `.is-disabled`)

### Token Usage
- Use `var(--sys-*)` and `var(--comp-*)` custom properties. These are runtime-themeable.
- **Do not** use the compile-time bridge (`$cu-*`, `$su-*`, `$tu-*`). Convert any remaining usages to `var(--sys-*)`.
- Color states: Use `color-mix(in srgb, var(--sys-...), black N%)` instead of `scaleColor()`.

### Token Tiers
1. `--ref-*` — raw palette/scales (theme-agnostic)
2. `--sys-*` — semantic M3 roles (light/dark aware) — **always point at `--ref-*`**
3. `--comp-*` — component-scoped — **always point at `--sys-*`**

## Components Requiring Refactor
Some components (Checkbox, Dialog, Progress, Switch, Tabs, Tooltip, Avatar) have not yet been refactored to the SUIT CSS + `--comp-*` standard.

When working on these components, **refactor them** to the canonical pattern. Use `_Button.scss` as the reference implementation.

## File Naming
- Component SCSS partials: `_ComponentName.scss` (PascalCase)
- They are `@use`d from `packages/components/scss/index.scss`

## What NOT to Do
- Do not add `@import` statements anywhere.
- Do not create utility classes inside component SCSS files.
- Do not add runtime dependencies. The system is CSS-only.
- Do not reference `@material/web` as a code dependency. It is a spec reference only.
