# Obake UI — Design Guidelines

## CSS Naming Convention: SUIT CSS

All component CSS uses **SUIT CSS** naming. This is the project standard.

### Syntax

| Element | Pattern | Example |
|---|---|---|
| Component | `PascalCase` | `.ObakeButton` |
| Descendant | `ComponentName-descendantName` | `.ObakeButton-icon` |
| Modifier | `ComponentName--modifierName` | `.ObakeButton--outlined` |
| State | `is-stateName` | `.is-active`, `.is-disabled` |

### Example

```html
<button class="ObakeButton ObakeButton--outlined is-active">
  <span class="ObakeButton-icon"></span>
  <span class="ObakeButton-label">Submit</span>
</button>
```

> All components must follow this convention. `_Button.scss` is the canonical reference implementation.

---

## Token Architecture

Tokens follow a three-tier architecture aligned with Material Design 3.

### Tier 1: Reference Tokens (`--ref-*`)
Raw, theme-agnostic values. Color palettes, font scales, spacing values.
```css
--ref-palette-blue-500: #28B1CC;
--ref-font-size-400: 27px;
--ref-spacing-40: 40px;
```

### Tier 2: System Tokens (`--sys-*`)
Semantic roles that map to Reference tokens. **Only tier with light/dark logic.**
```css
--sys-color-primary: var(--ref-palette-blue-500);
--sys-typescale-body-font: var(--ref-typeface-plain);
--sys-spacing-large: var(--ref-spacing-24);
```
Dark mode overrides are applied via `[data-theme="dark"]`.

### Tier 3: Component Tokens (`--comp-*`)
Scoped to a specific component's block selector. **Always point at `--sys-*`.**
```css
.ObakeButton {
  --comp-button-container-color: var(--sys-color-primary);
  --comp-button-label-color: var(--sys-color-on-primary);
  background: var(--comp-button-container-color);
  color: var(--comp-button-label-color);
}
```

### Compile-time bridge (deprecated)
Sass variables (`$cu-primary`, `$su-medium`) resolve at build time via `_sys-config.scss`. These are **not runtime-themeable** and must not be used in new code. Use `var(--sys-*)` instead.

---

## Color States

New components use `color-mix()` for hover/pressed states:
```css
.ObakeButton--outlined:hover {
  background: color-mix(in srgb, var(--sys-color-primary) 8%, transparent);
}
```

Do **not** use `scaleColor()` in new component code — it is compile-time only.

---

## Typography

| Role | Font | Usage |
|---|---|---|
| Display / Headline / Title | Antonio (condensed) | Headings, hero text |
| Body / Label | Helvetica (system) | Body copy, UI labels |

Scale: perfect fourth ratio (1.333) from a 16px base.

---

## Spacing

8px grid system. All spacing derives from `scaleGrid()`:

| Token | Value |
|---|---|
| `$su-xsmall` / `--ref-spacing-4` | 4px |
| `$su-small` / `--ref-spacing-8` | 8px |
| `$su-medium` / `--ref-spacing-16` | 16px |
| `$su-large` / `--ref-spacing-24` | 24px |
| `$su-xlarge` / `--ref-spacing-32` | 32px |

---

## Material Design 3 Alignment

Obake UI uses `@material/web` as a **visual and behavioral spec reference**, not as a code dependency. M3 updates are evaluated and ported manually, ensuring full control over the SUIT CSS structure and token customization.
