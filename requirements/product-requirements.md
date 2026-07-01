# Obake UI — Product Requirements

## Vision
Obake UI is a Material Design 3 aligned design system that provides the look and feel of Google's Material Web while granting developers **complete ownership** over styling, token generation, and component architecture. It can be consumed as CSS today and as Web Components in the future.

## User Personas

| Persona | Needs |
|---|---|
| **App Developer** | Drop-in CSS that looks like M3, with easy dark mode and customization via CSS custom properties. No lock-in to Lit or Google's implementation. |
| **Design System Consumer** | Consistent token vocabulary (`--ref-*`, `--sys-*`, `--comp-*`) to build on top of. Predictable class names. |
| **Contributor / AI Agent** | Clear conventions (SUIT CSS for new components, `@use` not `@import`, `--comp-*` tokens pointing at `--sys-*`). |

## Goals
- **Full Control:** Own every line of component CSS and token generation logic. Reference `@material/web` as a spec, not a dependency.
- **Standalone CSS:** Architect component SCSS in a decoupled manner so it can be exported as a standalone CSS library, or injected into Web Component Shadow DOM.
- **SUIT CSS Standard:** All component SCSS uses SUIT CSS naming (`ComponentName-descendant--modifier`).
- **Custom Token Generation:** Maintain local HCT color scripts in `@obake-ui/variables` to control palette generation and contrast algorithms.

## Scope

### In-Scope
- ~22 component SCSS partials: Button, Checkbox, Chips, Dialog, Divider, Elevation, FAB, Focus, Icon, IconButton, List, Menu, Progress, Radio, Ripple, Select, Slider, Switch, Tabs, TextField, Avatar, Tooltip.
- Three-tier token system (`--ref-*` → `--sys-*` → `--comp-*`) with light/dark theming.
- Local token generation script (`generate-tokens.mjs` in `@obake-ui/variables`).
- VitePress documentation site (`site/`).
- Component manifest (`manifest.json`) auto-generated from SCSS.

### Out-of-Scope
- Web Component JS wrappers (v2 initiative).
- React/Vue/Angular framework-specific wrappers.
- Custom components not in the Material spec (e.g., ExperienceCard, Daypicker).

## Acceptance Criteria
- All new/refactored components use SUIT CSS naming and `--comp-*` tokens pointing at `--sys-*`.
- `npm run build` produces valid CSS for all three packages.
- Dark mode works via `[data-theme="dark"]` with no recompilation.
- Component manifest regenerates cleanly after component changes.
