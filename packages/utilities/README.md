# @obake-ui/utilities

Obake UI utility classes (`.u-*`), the grid, CSS reset, and base element
typography. Depends on `@obake-ui/variables`.

## Install

```sh
npm install @obake-ui/variables @obake-ui/utilities
```

## Use the compiled CSS

```css
@import "@obake-ui/variables/styles";   /* tokens + themes first */
@import "@obake-ui/utilities/styles";   /* dist/utilities.css */
```

## Use the Sass source

```scss
@use "pkg:@obake-ui/utilities"; // responsive variants enabled
```

Classes: `.u-color-*`, `.u-background-*`, `.u-space*`, `.u-pad*`, `.u-size*`,
flex/display/position helpers, and `.grid` / `.grid__cell`.
