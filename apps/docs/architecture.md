# Architecture

Obake UI ships as three packages from one npm-workspaces monorepo. The full
write-up lives in `SYSTEM_ARCHITECTURE.md` at the repo root; this is the summary.

## Dependency flow

```
            @obake-ui/variables        (no dependencies)
          tokens · themes · fonts · Sass API
                     /            \
       @obake-ui/utilities    @obake-ui/components
        (depends: variables)   (depends: variables)
```

There is **no** edge between utilities and components — both depend solely on
`variables`. Component SCSS uses tokens, functions and mixins, never the `.u-*`
utility classes (utilities are app-level helpers applied in markup).

## The two entrypoints of `variables`

| Entrypoint | Emits | Used by |
|---|---|---|
| `scss/_index.scss` | **no CSS** — `@forward`s functions + `$ref/$cu/$su/$tu` vars | utilities & components (`@use "pkg:@obake-ui/variables"`) |
| `scss/styles.scss` → `dist/variables.css` | `@font-face`, `:root` tokens, dark theme | the browser (load once) |

## Token tiers

1. **`--ref-*`** — theme-agnostic raw palette/scales.
2. **`--sys-*`** — semantic M3 roles; the only tier with light/dark.
3. **`--comp-*`** — per-component, pointing at `--sys-*`.

## Build

`npm run build` compiles each workspace in dependency order
(variables → utilities → components) with Dart Sass. Cross-package Sass resolves
via the `pkg:` importer (`--pkg-importer=node`). CSS bundles `@use` their
partials; `@forward` is reserved for Sass APIs.

## Runtime load order

```css
@import "@obake-ui/variables/styles";
@import "@obake-ui/utilities/styles";
@import "@obake-ui/components/styles";
```
