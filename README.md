# Obake UI

Obake UI is a Material Design 3 aligned CSS/SCSS design system. It provides the visual language of Google's Material Web while giving developers full ownership over styling, token generation, and component architecture.

## Packages

Published as three independent npm packages from a monorepo:

| Package | Description | Dependencies |
|---|---|---|
| [`@obake-ui/variables`](packages/variables) | Design tokens, themes (light/dark), `@font-face`, Sass functions/variables API, token generation scripts | None |
| [`@obake-ui/utilities`](packages/utilities) | Utility classes, grid, CSS reset, base typography | `variables` |
| [`@obake-ui/components`](packages/components) | Component CSS (22 components), shared mixins, component manifest | `variables` |

## Tech Stack
- **Styling:** SCSS compiled via Dart Sass
- **CSS Methodology:** SUIT CSS
- **Monorepo:** npm workspaces
- **Documentation:** VitePress (`site/`)
- **Token Generation:** HCT color scripts via `@material/material-color-utilities` (devDependency)

## Quick Start

```sh
git clone <repository-url>
cd obake-ui
npm install           # link workspaces
npm run build         # build variables → utilities → components
npm run docs:dev      # launch VitePress locally
```

### Using in an app

Load the compiled CSS in dependency order:

```css
@import "@obake-ui/variables/styles";
@import "@obake-ui/utilities/styles";
@import "@obake-ui/components/styles";
```

Toggle dark mode: `<html data-theme="dark">`.

## Documentation

| File | Scope |
|---|---|
| [CLAUDE.md](CLAUDE.md) | AI agent coding instructions |
| [DESIGN.md](DESIGN.md) | Visual design guidelines, SUIT CSS conventions, token structure |
| [requirements/product-requirements.md](requirements/product-requirements.md) | Goals, user personas, scope, acceptance criteria |
| [requirements/technical-design.md](requirements/technical-design.md) | Architecture, build system, token mapping, component refactor status |
| [requirements/roadmap.md](requirements/roadmap.md) | Phased milestones and progress tracking |
