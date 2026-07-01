# Tokens

Obake UI uses a Material 3 style **3-tier** token architecture, all `--` prefixed
and defined in `@obake-ui/variables`. Full mapping: `requirements/technical-design.md`.

| Tier | Prefix | Theme-aware? | Role |
|---|---|---|---|
| Reference | `--ref-*` | No | Raw palette & scales (`--ref-palette-blue-500`, `--ref-spacing-16`). Never points at another token. |
| System | `--sys-*` | **Yes** | Semantic roles (`--sys-color-primary`, `--sys-color-surface`). The only tier with light/dark. |
| Component | `--comp-*` | Inherited | Per-component (`--comp-button-container-color`), pointing only at `--sys-*`. |

## Theming

Light is the default (`:root`); dark is opt-in:

```html
<html data-theme="dark">
```

Only `--sys-*` roles are remapped for dark — reference values and component
tokens are untouched, so the whole system re-themes from one place.

## Using tokens

```css
.thing { color: var(--sys-color-primary); padding: var(--sys-spacing-medium); }
```

In Sass, the silent API exposes functions and bridge variables:

```scss
@use "pkg:@obake-ui/variables" as *;
.thing { gap: scaleGrid(2); color: $cu-primary; }
```
