# Obake UI - Design Guidelines

## Naming Conventions
We strictly adhere to the **SUIT CSS** naming convention for all structural HTML/CSS within our Web Components.

### SUIT CSS Basics
- **Component:** PascalCase (`.ObakeButton`)
- **Descendant:** ComponentName-descendantName (`.ObakeButton-icon`)
- **Modifier:** ComponentName--modifierName (`.ObakeButton--primary`)
- **State:** is-stateName (`.is-active`, `.is-disabled`)

*Example:*
```html
<button class="ObakeButton ObakeButton--primary is-active">
  <span class="ObakeButton-icon"></span>
  <span class="ObakeButton-label">Submit</span>
</button>
```

## Token Structure
Tokens follow a three-tier architecture, aligning with Material Design 3 but prefixing custom namespaces where appropriate.

1. **Reference Tokens (`--ref-*`)**: The raw, theme-agnostic color palettes, font scales, and spacing values.
2. **System Tokens (`--sys-*`)**: Semantic tokens (e.g., `--sys-color-primary`, `--sys-typescale-body`) that map to the Reference Tokens. Light/Dark mode logic is handled at this level.
3. **Component Tokens (`--comp-*`)**: Scoped to specific components (e.g., `--comp-button-bg-color`), mapping strictly to System Tokens.

## Google Material Web Alignment
While we use `@material/web` as a visual and behavioral baseline, our implementation is distinct. If Material Design 3 updates its specs, we evaluate the changes and port them over manually, ensuring our SUIT CSS structure and token customization capabilities remain intact.
