# Obake UI — Token Mapping (Material 3, 3-tier)

Pipeline: **raw value → Tier 1 `ref` → Tier 2 `sys` (light + dark) → Tier 3 `comp`**.

Rules enforced:
- `ref` holds concrete values, is theme-agnostic, and never points at another token.
- `sys` is the **only** tier with light/dark logic; it always points at `ref`.
- `comp` points at `sys` only, is defined once, and inherits theming automatically.

## Color

| Old raw value | Tier 1 `--ref-*` | Tier 2 `--sys-*` (light) | Tier 2 (dark override) | Example Tier 3 `--comp-*` |
|---|---|---|---|---|
| `#28B1CC` (brand blue) | `palette-blue-500` | `color-primary` → blue-500 | `color-primary` → blue-300 | `button-container-color` |
| `#006A80` | `palette-blue-700` | `color-primary-hover` → blue-700 | → blue-500 | `button-container-color-hover` |
| `#F7F9FA` | `palette-blue-50` | `color-primary-container` → blue-50 | → blue-700 | — |
| `#1B2426` | `palette-blue-900` / `neutral-900` | `color-on-primary-container`, `color-surface-inverse` | `color-surface-container` | — |
| `#FFFFFF` | `palette-neutral-0` | `color-surface`, `color-on-primary` | `color-on-primary` → blue-900 | `button-label-color` |
| `#090A0A` | `palette-neutral-1000` | `color-on-surface` | `color-surface`/`color-background` | — |
| `#6C7C80` | `palette-neutral-500` | `color-on-surface-variant` | `color-outline` | — |
| `#BCC9CC` | `palette-neutral-300` | `color-outline` | `color-on-surface-variant` | — |
| `#29CC29` (green) | `palette-green-500/700` | `color-secondary`, `color-success` | → green-300 | — |
| `#9629CC` (purple) | `palette-purple-500` | `color-tertiary` | → purple-300 | — |
| `#E26362` (status) | `palette-red-500` | `color-error` | (same) | `button-container-color` (`--error`) |
| `#FF8F00` (status) | `palette-orange-500` | `color-warning` | (same) | — |

## Typography

| Old | Tier 1 | Tier 2 |
|---|---|---|
| `'Antonio'` display | `typeface-brand` | `typescale-display/headline/title-font` |
| `Helvetica` body | `typeface-plain` | `typescale-body/label-font` |
| 11–84px (perfect-fourth) | `font-size-100…800` | `typescale-*-size` |
| `1.5` / `1.2` | `line-height-base/tight` | `typescale-body-line-height` |
| `400/600/700` | `font-weight-regular/medium/bold` | `typescale-*-weight` |

## Spacing / Shape / Motion

| Old | Tier 1 | Tier 2 |
|---|---|---|
| 0–80px (8px grid) | `spacing-0…80` | `spacing-none…huge` |
| radii 0/2/4/8/full | `shape-none…full` | `shape-none…full` |
| 1/2/4px borders | `spacing-1/2/4` | `border-width-thin/medium/thick` |
| 250ms / 750ms | `duration-short/long` | `motion-duration-short/long` |
| state opacities | — | `state-hover/focus/pressed/disabled-opacity` |

## Legacy custom-property migration (portfolio-origin components)

| Old role (portfolio-css `--sys-*`) | New role (`--sys-*`) |
|---|---|
| `color-background` | `color-surface` |
| `color-background-dark` | `color-surface-inverse` |
| `color-text` | `color-on-surface` |
| `color-text-muted` | `color-on-surface-variant` |
| `color-text-heading` | `color-on-primary-container` |
| `color-border` | `color-outline-strong` |
| `layout-gap` / `layout-padding` | `spacing-large` / `spacing-medium` |
| `transition-short` | `motion-duration-short` |
