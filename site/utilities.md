# Utilities

`@obake-ui/utilities` provides atomic helper classes (prefix `.u-`), the grid, a
CSS reset, and base element typography. All are theme-aware where relevant
(color utilities reference `--sys-*`).

## Families

| Family | Examples |
|---|---|
| Color (text) | `.u-color-primary`, `.u-color-error`, `.u-color-muted` |
| Color (background) | `.u-background-surface`, `.u-background-primary`, `.u-background-inverse` |
| Spacing | `.u-space*`, `.u-pad*` (e.g. `.u-spaceTopMd`, `.u-padSidesLg`) + responsive variants |
| Size | `.u-size*` |
| Layout | flex / display / position / max-width helpers |
| Grid | `.grid`, `.grid__cell`, `.grid--with-gutter` |

## Install & load

```sh
npm install @obake-ui/variables @obake-ui/utilities
```

```css
@import "@obake-ui/variables/styles";   /* first */
@import "@obake-ui/utilities/styles";
```

> The showcase site doesn't load `utilities/styles` globally because its reset +
> base typography would restyle VitePress itself. Preview utilities in an
> isolated page or app.
