# Obake UI - Technical Design

## Architecture Overview
Obake UI consists of three primary packages:
1. `@obake-ui/variables`: Houses design tokens, SCSS APIs, and the local token generation logic.
2. `@obake-ui/utilities`: Provides CSS utility classes, resets, and grid helpers.
3. `@obake-ui/components`: Contains the custom Web Components (`<obake-*>`) and their decoupled SCSS styles.

## 1. Custom Web Components (`@obake-ui/components`)
We will create custom elements (e.g., `class ObakeButton extends HTMLElement` or extending `LitElement` if we choose to adopt Lit locally) that serve as our component implementation.

### Decoupled SCSS Strategy
To ensure the CSS can eventually be exported as a standalone library:
- Component styles are written in SCSS and use **SUIT CSS** naming conventions (e.g., `.ObakeButton-icon--active`).
- The Web Component will inject this compiled CSS into its Shadow DOM.
- By decoupling the CSS classes from the JS logic, consumers can theoretically import the CSS and use the class names on their own HTML tags.

## 2. Token Generation (`@obake-ui/variables`)
Instead of relying on `@material/material-color-utilities` at runtime or as an opaque build step, we will extract the core color generation logic (HCT color space conversions, palette generation) into local scripts.
- The scripts will take a source color and output our SCSS variables.
- This allows us to modify the contrast ratios or tonal steps without waiting for upstream changes.

## 3. Package Management and Build
- The monorepo uses npm workspaces.
- `Dart Sass` will compile the SCSS into CSS.
- We will likely need a lightweight bundler (like Vite or Rollup) for the Web Components package to handle JS/TS compilation and potentially inline the CSS into the JS modules.
