# Obake UI - Product Requirements

## Overview
Obake UI is transitioning from a purely CSS-based framework to a fully controllable Web Component library using Google Material Web (`@material/web`) as a foundational reference. The goal is to retain complete ownership over the code, styles, and architecture to allow for maximum customizability.

## Goals
- **Full Control:** Extract components and styles from `@material/web` rather than treating it as a black-box dependency.
- **Standalone CSS:** Architect component styles (SCSS) in a decoupled manner so they can be exported as a standalone CSS library in the future.
- **SUIT CSS Integration:** Inside Web Component wrappers, utilize SUIT CSS (`ComponentName-descendant--modifier`) naming conventions instead of arbitrary or unreadable generated classes.
- **Custom Token Generation:** Maintain internal logic for generating Material 3 palettes and tokens, granting the ability to adjust the underlying color math and contrast algorithms.

## Scope
### In-Scope
- Standard Material components (Button, Checkbox, Divider, Slider, Tabs, Progress, Select, etc.).
- Complete local reimplementation of Web Component logic and structure (Shadow DOM/Light DOM) patterned after Google Material Web.
- A custom token generator script in `@obake-ui/variables`.
- Updates to VitePress documentation (`@obake-ui/docs`).

### Out-of-Scope
- Legacy custom components (e.g., ExperienceCard, Daypicker) not defined in the core Material specification.
- React/Vue specific wrappers (handled by generic Web Component compatibility).

## User Needs
Users of Obake UI (developers and designers) need a system that looks and feels like Material Design 3 but doesn't lock them into Google's specific Lit implementation decisions or restrict styling overrides. They need a system that can be consumed as Web Components today and purely as CSS utilities tomorrow.
