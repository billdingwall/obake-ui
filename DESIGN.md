---
colors:
  primary: "#28B1CC"
  secondary: "#9629CC"
  tertiary: "#29CC29"
  neutral: "#BCC9CC"
  surface: "#FFFFFF"
  onSurface: "#090A0A"
typography:
  fontFamily: "Helvetica, Arial, sans-serif"
  displayFamily: "'Antonio', Helvetica, sans-serif"
  h1: "84px"
  body: "20px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
radii:
  sm: "2px"
  md: "4px"
---

# Obake UI — Design Guidelines

> **Source of truth.** The frontmatter above is a flattened summary for tooling and LLM context only. The authoritative token definitions live in [`packages/variables/scss/_css-tokens.scss`](packages/variables/scss/_css-tokens.scss), which generates both the published `--ref-*`/`--sys-*` custom properties and the AI-readable `tokens.json`. Change tokens there — never here — then re-run `npm run generate:tokens -w @obake-ui/variables`.

<!-- 021-design:mapping start -->
## Design System Mapping

*Bring-your-own (`tools.design: obake-ui`) — and self-referential: Obake UI **is** the design system, so each project role points at the `--sys-*` token this repo itself publishes.*

| Project role | System token | Notes |
|---|---|---|
| primary color | `--sys-color-primary` | `#28B1CC` via `--ref-color-blue` |
| surface color | `--sys-color-surface` | light/dark aware; overridden under `[data-theme="dark"]` |
| body typography | `--sys-typescale-body-font` / `--sys-typescale-body-size` | Helvetica @ 20px |
| display typography | `--sys-typescale-display-font` / `--sys-typescale-display-size` | Antonio @ 84px |
| spacing (md) | `--sys-spacing-medium` | 16px on the 8px grid |
| radius (md) | `--sys-shape-medium` | 4px |

**Token artifacts:** generated into `packages/variables/dist/` (CSS custom properties + `tokens.json`) by the variables build — not `requirements/_design/tokens/`, since the token pipeline is this project's own deliverable rather than an imported third-party export. The scaffolded `requirements/_design/tokens/` directory is therefore unused here.
<!-- 021-design:mapping end -->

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
