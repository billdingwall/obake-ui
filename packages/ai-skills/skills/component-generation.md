# AI Skill: Obake UI Component Generation

You are generating a new component for the Obake UI design system. Follow these rules exactly.

## SUIT CSS Naming Convention

All components use **SUIT CSS** naming with **no namespace prefix** (v1 convention):

| Pattern | Syntax | Example |
|---|---|---|
| Component | `ComponentName` | `.Button` |
| Descendant | `ComponentName-descendant` | `.Button-icon` |
| Modifier | `ComponentName--modifier` | `.Button--primary` |
| State | `is-state` | `.is-active` |

## Token Consumption

Components use a 3-tier CSS custom property system:

1. **Reference tokens** (`--ref-*`): Raw palette values. Never use directly in component styles.
2. **System tokens** (`--sys-*`): Semantic roles (e.g., `--sys-color-primary`). Theme-aware (light/dark).
3. **Component tokens** (`--comp-*`): Scoped to the component block. Always point at `--sys-*`.

### Pattern

```scss
@use "pkg:@obake-ui/variables" as *;

.ComponentName {
  --comp-componentname-container-color: var(--sys-color-primary);
  --comp-componentname-label-color: var(--sys-color-on-primary);

  background: var(--comp-componentname-container-color);
  color: var(--comp-componentname-label-color);
}

.ComponentName-descendant { }
.ComponentName--modifier {
  --comp-componentname-container-color: var(--sys-color-secondary);
}
```

## File Naming

- SCSS partial: `_ComponentName.scss` (PascalCase)
- Web Component: `obake-componentname.js` (lowercase, kebab-case tag)
- Add `@use` to `packages/components/scss/index.scss`

## Color States

Use `color-mix()` for interaction states:
```css
.ComponentName:hover {
  background: color-mix(in srgb, var(--sys-color-primary) 8%, transparent);
}
```

Do NOT use Sass `scaleColor()` — it is compile-time only.

## Web Component Wrapper (for interactive components)

```javascript
export class ComponentName extends HTMLElement {
  static get observedAttributes() { return ['disabled', 'variant']; }
  connectedCallback() { this._render(); }
  attributeChangedCallback() { this._render(); }
  _render() {
    // Build Light DOM with SUIT CSS classes
  }
}
customElements.define('obake-componentname', ComponentName);
```

## Checklist Before Submitting

- [ ] SCSS uses `@use "pkg:@obake-ui/variables" as *;`
- [ ] All class names follow SUIT CSS (PascalCase, no prefix)
- [ ] Component tokens (`--comp-*`) defined on the block selector
- [ ] Component tokens point at `--sys-*`, never at `--ref-*` or raw values
- [ ] States use `:hover`/`:focus-visible` (native) or `.is-*` (JS-driven)
- [ ] Color states use `color-mix()`, not `scaleColor()`
- [ ] File added to `index.scss`
