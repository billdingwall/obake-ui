# Obake UI

A Material Design 3 aligned CSS/SCSS design system, published as three
independent npm packages from an npm-workspaces monorepo:

- **[`@obake-ui/variables`](packages/variables)** — design tokens, themes
  (light/dark), `@font-face`, and the Sass functions/variables API. No deps.
- **[`@obake-ui/utilities`](packages/utilities)** — utility classes, the grid,
  CSS reset, and base element typography. Depends on `variables`.
- **[`@obake-ui/components`](packages/components)** — component CSS (unprefixed
  BEM) + component mixins, plus the component manifest. Depends on `variables`.

## Quick start

```sh
npm install            # link workspaces
npm run build          # build all three packages (variables → utilities → components)
npm run docs:dev       # run the VitePress showcase locally
```

In an app, load the compiled CSS in dependency order:

```css
@import "@obake-ui/variables/styles";
@import "@obake-ui/utilities/styles";
@import "@obake-ui/components/styles";
```

## Documentation

- **[SYSTEM_ARCHITECTURE.md](SYSTEM_ARCHITECTURE.md)** — full system overview:
  package scopes, dependency flow, token tiers, and the build system.
- **[design/TOKENS.md](design/TOKENS.md)** — token mapping (raw → ref → sys → comp).
- **[CLAUDE.md](CLAUDE.md)** — contributor / agent guidance.
- **`apps/docs`** — the browser showcase (component catalog driven by
  `packages/components/manifest.json`).
