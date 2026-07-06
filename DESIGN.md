# Obake UI — Design Guidelines

## CSS Naming Convention: SUIT CSS (Unprefixed)

All component CSS uses **unprefixed PascalCase SUIT CSS**. A namespace prefix strategy is deferred to v2.

### Syntax

| Element | Pattern | Example |
|---|---|---|
| Component | `ComponentName` | `.Button` |
| Descendant | `ComponentName-descendantName` | `.Button-icon` |
| Modifier | `ComponentName--modifierName` | `.Button--outlined` |
| State | `is-stateName` | `.is-active`, `.is-disabled` |
| Utility | `u-utilityName` | `.u-textCenter`, `.u-flexRow` |

### Example

```html
<button class="Button Button--outlined is-active">
  <span class="Button-icon"></span>
  <span class="Button-label">Submit</span>
</button>
```

> `_Button.scss` is the canonical reference implementation.

---

## Token Architecture

### CSS Custom Properties (3-Tier)

Tokens follow a three-tier architecture for runtime theming:

#### Tier 1: Reference Tokens (`--ref-*`)
Raw, theme-agnostic values.
```css
--ref-palette-primary-40: #006879;
--ref-font-size-400: 27px;
--ref-spacing-40: 40px;
```

#### Tier 2: System Tokens (`--sys-*`)
Semantic roles. **Only tier with light/dark logic.**
```css
--sys-color-primary: var(--ref-palette-primary-40);
--sys-typescale-body-font: var(--ref-typeface-plain);
```
Dark mode overrides via `[data-theme="dark"]`.

#### Tier 3: Component Tokens (`--comp-*`)
Scoped to a component block. **Always point at `--sys-*`.**
```css
.Button {
  --comp-button-container-color: var(--sys-color-primary);
  --comp-button-label-color: var(--sys-color-on-primary);
  background: var(--comp-button-container-color);
  color: var(--comp-button-label-color);
}
```

### AI-Readable Token Dictionary (JSON)

The token pipeline also outputs `tokens.json` with metadata for LLM and Figma Plugin consumption:

```json
{
  "obake-color-background-button-primary-hover": {
    "value": "#0056b3",
    "type": "color",
    "description": "Background color for the primary action button during hover.",
    "ai_context": {
      "element": "Button",
      "variant": "Primary",
      "interaction": "Hover",
      "contrast_requirement": "WCAG AA against #FFFFFF"
    }
  }
}
```

### Compile-time bridge (deprecated)
Sass variables (`$cu-primary`, `$su-medium`) via `_sys-config.scss`. **Not runtime-themeable.** Use `var(--sys-*)` instead.

---

## Color States

```css
.Button--outlined:hover {
  background: color-mix(in srgb, var(--sys-color-primary) 8%, transparent);
}
```

Do **not** use `scaleColor()` — compile-time only.

---

## Typography

| Role | Font | Usage |
|---|---|---|
| Display / Headline / Title | Antonio (condensed) | Headings, hero text |
| Body / Label | Helvetica (system) | Body copy, UI labels |

Scale: perfect fourth ratio (1.333) from a 16px base.

---

## Spacing

8px grid system:

| Token | Value |
|---|---|
| `--ref-spacing-4` | 4px |
| `--ref-spacing-8` | 8px |
| `--ref-spacing-16` | 16px |
| `--ref-spacing-24` | 24px |
| `--ref-spacing-32` | 32px |

---

## Web Component Patterns

```html
<obake-button variant="outlined" disabled>Click me</obake-button>
```

Web Components use Light DOM, apply SUIT CSS classes. No Shadow DOM.

---

## Material Design 3 Alignment

`@material/web` is a **spec reference only**, not a code dependency.
