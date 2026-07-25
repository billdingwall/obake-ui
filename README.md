# Obake UI

Obake UI is an AI-integrated, framework-agnostic design system with bi-directional Figma synchronization. It eliminates design-code drift by treating structured HTML/CSS as the single source of truth that actively generates and updates Figma components.

## Packages

| Package | Description |
|---|---|
| [`@obake-ui/variables`](packages/variables) | Design tokens (CSS custom properties + AI-readable JSON), themes, fonts, Sass API |
| [`@obake-ui/utilities`](packages/utilities) | Utility classes (`u-*`), CSS reset, base typography |
| [`@obake-ui/components`](packages/components) | Component CSS (SUIT CSS) + Web Component wrappers |
| [`@obake-ui/cli`](packages/cli) | CLI toolchain: build, lint, manifest |
| [`@obake-ui/ai-skills`](packages/ai-skills) | Pre-packaged LLM prompts for component generation |

## Tech Stack
- **Styling:** SCSS compiled via Dart Sass
- **CSS Methodology:** SUIT CSS (unprefixed PascalCase)
- **Web Components:** Vanilla Custom Elements (Light DOM)
- **Monorepo:** npm workspaces
- **Documentation:** VitePress (`site/`)
- **Token Generation:** HCT color scripts + AI-readable JSON output
- **CLI:** `obake` command-line toolchain

## Quick Start

```sh
git clone <repository-url>
cd obake-ui
npm install           # link workspaces
npm run build         # build variables → utilities → components
obake build           # or use the CLI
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

### Using Web Components

```html
<script type="module" src="@obake-ui/components/src/index.js"></script>
<obake-button variant="outlined">Click me</obake-button>
```

## Documentation

| File | Scope |
|---|---|
| [CLAUDE.md](CLAUDE.md) | AI agent coding instructions |
| [DESIGN.md](DESIGN.md) | Visual design guidelines, SUIT CSS, token architecture |
| [requirements/01-PRD.md](requirements/01-PRD.md) | Product vision, personas, scope, success metrics |
| [requirements/02-EDD.md](requirements/02-EDD.md) | Experience design: journeys, interaction architecture, a11y standards |
| [requirements/03-TDD.md](requirements/03-TDD.md) | Architecture, build system, token pipeline, component status |
| [requirements/04-BACKLOG.md](requirements/04-BACKLOG.md) | Epics, acceptance criteria, open questions register |
| [requirements/05-ROADMAP.md](requirements/05-ROADMAP.md) | Phased milestones and progress tracking |

This project is managed with [Zero Two One](https://github.com/billdingwall/zero-two-one) — lifecycle phase and tooling are recorded in `.zero-two-one.json`. Run `npx 021 status` for current state.
