# @obake-ui/variables

Obake UI design tokens — the foundation. Ships **Sass + CSS variables, themes
(light/dark), `@font-face`, and Sass functions**. No dependencies.

## Install

```sh
npm install @obake-ui/variables
```

## Use the runtime CSS (tokens + themes + fonts)

Load once at the root of your app, **before** utilities/components:

```css
@import "@obake-ui/variables/styles"; /* dist/variables.css */
```

Toggle dark mode with `<html data-theme="dark">`.

## Use the Sass API (functions + variables, emits no CSS)

```scss
@use "pkg:@obake-ui/variables" as *;

.thing {
  color: $cu-primary;        // bridge variable
  gap: scaleGrid(2);         // 16px
  border-radius: $border-radius-medium;
}
```

(Compile with Dart Sass's `--pkg-importer=node`.)

## Token tiers

`--ref-*` (raw palette/scales) → `--sys-*` (semantic M3 roles, the light/dark
switch) → consumed by `--comp-*` in components. See `requirements/technical-design.md`.
