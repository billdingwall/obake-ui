# Experience Design Document (EDD): Obake UI

**Document Status:** Draft v0.1 (authored 2026-07-25 during the Zero Two One migration)
**Target Release:** v1.0
**Related Docs:** [Product Requirements](01-PRD.md) · [Technical Design](03-TDD.md) · [Roadmap](05-ROADMAP.md) · [Project Backlog](04-BACKLOG.md) · [DESIGN.md](../DESIGN.md)

> **Scope note.** Obake UI is a design system, not an application, so this EDD covers two distinct experience layers and keeps them explicitly separate:
>
> 1. **The consumer experience** — how developers, designers, docs writers, and AI agents *experience consuming and contributing to the system*. This is Obake UI's real product UX.
> 2. **The component experience contract** — the interaction and state guarantees Obake UI makes to the end users of applications built with it. Obake UI does not own those applications' journeys; it owns the guarantees their components honour.
>
> Design token values live in [`DESIGN.md`](../DESIGN.md) and are generated from `packages/variables/`. This document references token *roles*, never literal values.

---

## Target User & Core Journeys

Personas are inherited from [PRD §5](01-PRD.md#5-target-audience--use-cases) — restated here as journeys rather than needs. Each maps to a delivery domain in [`04-BACKLOG.md`](04-BACKLOG.md).

| Persona | Description | Core Journey |
| :--- | :--- | :--- |
| **Front-End Developer** (Code) | Consumes the published packages in any framework, or none. Judges the system by whether the first component works without reading a manual. | Install `@obake-ui/components` → copy a SUIT pattern or drop in `<obake-button>` → get a themed, accessible, framework-agnostic component → `obake lint` confirms compliance before the PR. |
| **UX/UI Designer** (Figma) | Works in a Figma library that must reflect production truth without manual upkeep. | Open the generated Figma library → see components, variants, and variable modes mirroring shipped CSS → check a drift badge to confirm currency → read component docs without leaving Figma. |
| **Documentation Writer** (Docs) | Owns narrative quality, not synchronization. | A component merges → its page, live example, class API, and token list generate automatically → the coverage gate fails the build if anything is undocumented → authoring effort goes to guides, not tables. |
| **AI Agent / Coding Assistant** | A **first-class user**, not an integration. Consumes structured artifacts and is also the system's primary implementer (Epic 0). | Load `tokens.json` / `manifest.json` / AI Skills → generate a component from a natural-language prompt → self-verify with `obake lint` → open a PR that passes gates first time. |
| **Brand / Consuming Team** | Needs the system to carry their brand without forking it. | Edit one theme config file (seeds + role overrides) → rebuild → consistent re-theme across CSS, `tokens.json`, docs, and Figma variables → preview on the Kitchen Sink before shipping. |

**The defining journey.** Every persona above converges on one loop: *change the source → every downstream surface regenerates → a gate proves it.* The experience goal for the whole system is that this loop feels **mechanical and boring** — no surface ever requires manual reconciliation, and no contributor is asked to remember something a gate could check.

---

## Interaction Architecture

* **Navigation paradigm (docs site).** Two entry modes, deliberately separate: **reference** (generated per-component and per-token pages, sidebar derived from `manifest.json` so navigation cannot omit a documented entry) and **narrative** (hand-authored getting-started and theming guides). Reference pages are never hand-edited; narrative pages are never generated.
* **The Kitchen Sink as holistic view.** A single static page rendering every token, utility, and component across its full modifier × state matrix, with light/dark and custom-theme preview. It exists because clicking through dozens of reference pages does not convey *system coherence* — the Kitchen Sink is how a designer or stakeholder judges whether the system hangs together.
* **Layout structures.** An 8px spacing grid (`--sys-spacing-*`) is the single rhythm for both the system's own surfaces and consuming applications. Components are layout-agnostic: they never impose outer margin, so composition stays the consumer's decision.
* **Information hierarchy.** Progressive disclosure per component page: live example first (what it looks like), then static HTML pattern (how to use it), then class API and consumed tokens (how to extend it), then Web Component API and refactor/drift status (how to trust it). An AI agent reads the same order via `manifest.json`.
* **Machine-readable parity.** Every human-facing surface has a machine equivalent — docs site ↔ `llms.txt`, component pages ↔ `manifest.json`, token reference ↔ `tokens.json`. Neither is a second-class rendering of the other; both generate from the same artifacts.

---

## Core Workflows

### Consuming a component for the first time
- **User Action:** Installs the package and copies a pattern from the docs, or writes `<obake-button variant="filled">`.
- **System Response:** Component renders themed and accessible with no configuration, no framework dependency, and no runtime CSS-in-JS. The Web Component applies the identical SUIT classes as the static pattern.
- **Experience Goal:** *Nothing to learn first.* The static and Web Component paths are interchangeable, so a consumer never has to pick an architecture before seeing the component work.

### Generating a component with an AI agent
- **User Action:** Prompts an assistant loaded with Obake AI Skills: "create a user profile card".
- **System Response:** The agent emits SUIT-compliant HTML/SCSS using only valid `--sys-*`/`--comp-*` tokens, then self-verifies with `obake lint`.
- **Experience Goal:** *First-pass correctness ≥ 95%* ([PRD §12](01-PRD.md)). The system's naming and token structure are the prompt — success means the agent needs no correction round, and failures are attributable to a missing convention rather than a missing example.

### Re-theming for a consuming brand
- **User Action:** Edits `_theme.config.scss` — seed colors, typefaces, role overrides — and rebuilds.
- **System Response:** Seeds regenerate the `--ref-*` palette via HCT generation, preserving tonal relationships and contrast; `--sys-*`/`--comp-*` re-emit; CSS, `tokens.json`, docs, and Figma variable modes all update from the one run. Unknown config keys **fail the build**.
- **Experience Goal:** *Confidence without auditing.* The consumer changes one file and trusts the cascade. A typo is a build error, never a silently wrong colour shipped to production.

### Reviewing design parity
- **User Action:** A designer opens the Figma library after a CSS change merges.
- **System Response:** Delta sync updates the library within two minutes; drift badges report per-component sync state; the docs drift dashboard reports variance across all three surface pairs.
- **Experience Goal:** *Stale state is visible, not discovered.* A designer should never be the mechanism by which drift is detected.

### Contributing a component (agent-delivered)
- **User Action:** An accountable lead scopes a backlog task with acceptance criteria.
- **System Response:** Speckit decomposes it into an executable spec; Claude Code implements; pre-flight `obake lint`/`obake build` run before the PR; the gate pipeline verifies; the lead reviews a PR that already passes lint, build, and coverage.
- **Experience Goal:** *Review is judgment, not proofreading.* The gates absorb everything mechanical so human attention goes to whether the component is the right one.

---

## State Management (UX Perspective)

Two tables, because Obake UI has two state surfaces.

### Component interaction states (the contract to end users)

Every interactive component implements this matrix. State opacities are tokens, not per-component decisions, so states are consistent across the library by construction.

| State | Definition | Expected UX Presentation |
| :--- | :--- | :--- |
| **Enabled** | Default interactive state. | Full-opacity container and label from `--comp-*` tokens. |
| **Hover** | Pointer over target. | Overlay at `--sys-state-hover-opacity` (0.08) composited via `color-mix`. Pointer-only; never the sole affordance. |
| **Focus (visible)** | Keyboard focus. | The Focus Ring primitive, always visible — never suppressed. Overlay at `--sys-state-focus-opacity` (0.12). |
| **Pressed** | Active press/click. | Overlay at `--sys-state-pressed-opacity` (0.16), optional Ripple. |
| **Disabled** | Non-interactive. | `--sys-state-disabled-opacity` (0.40), `aria-disabled`, removed from tab order. Contrast floor is explicitly **not** enforced for disabled text, per WCAG. |
| **Selected / Checked** | Persistent chosen state (Checkbox, Radio, Switch, Tabs, Chips). | Distinct container/label tokens — never colour alone; paired with an icon or position change. |
| **Error / Invalid** | Failed validation (TextField, Select). | `--sys-color-error` container/outline plus a text message; `aria-invalid` and `aria-describedby` wired to it. |
| **Indeterminate** | Partially-set or unknown-duration (Checkbox, Progress). | Explicit third visual — never a styled approximation of checked. |

### System surface states (the contract to consumers)

| State | Definition | Expected UX Presentation |
| :--- | :--- | :--- |
| **Generated & current** | Artifacts match source. | Docs, Kitchen Sink, and Figma render live content; no badge. |
| **Drifted** | A surface pair diverges beyond tolerance. | Drift badge on the component's docs page and Figma component; entry in `drift-report.json` and the dashboard. |
| **Undocumented** | A manifest entry has no page. | **Build failure.** There is deliberately no "missing docs" empty state — the coverage gate forbids it reaching a user. |
| **Unrefactored** | Component predates the SUIT + `--comp-*` standard. | Refactor status surfaced on the component page and in [TDD §10](03-TDD.md); tracked as backlog debt, not hidden. |

---

## Design System & Token Architecture

*Values live in [`DESIGN.md`](../DESIGN.md) and `packages/variables/`. Roles only, here.*

* **Three tiers, one direction.** `--ref-*` (raw) → `--sys-*` (semantic, the only light/dark-aware tier) → `--comp-*` (component-scoped). A component consumes `--comp-*`, which points at `--sys-*`. Reaching past a tier is a lint failure, so the theming contract cannot be bypassed under deadline pressure.
* **No hardcoded values.** Every semantic value maps to a token; `obake lint` enforces it. Colour state derivation uses `color-mix(in srgb, …)` at runtime rather than compile-time `scaleColor()`, so states re-theme with the token.
* **Composability over configuration.** Components are single-responsibility blocks composed by the consumer. Layout is not a component concern; utilities (`u-*`) handle it.
* **Typography.** A modular scale (perfect fourth, 1.333) across `--sys-typescale-*`, splitting display/headline/title (brand typeface) from body/label (plain typeface).
* **Theming is a first-class path, not an escape hatch.** Runtime CSS custom properties mean a theme switch requires no rebuild by the consumer; `[data-theme="dark"]` is a token override, not a parallel stylesheet.

---

## Accessibility (a11y) Standards

**WCAG 2.1 AA is a floor and a merge gate**, not an audit ([PRD §7.5](01-PRD.md), DoD item 4). A component failing keyboard traversal or AA contrast fails CI.

* **Keyboard navigation.** Every interactive element is focusable and operable by keyboard, follows the applicable [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/) pattern for arrow-key/roving-tabindex behaviour (Tabs, Menu, Radio, Slider), and traps focus only where the pattern requires it (Dialog).
* **Visible focus, always.** The Focus Ring primitive is a system component precisely so focus indication cannot be locally suppressed for aesthetics.
* **ARIA requirements.** Roles, states, and properties per the applicable APG pattern. Web Component wrappers must apply the same ARIA as the static pattern — parity is testable, and a wrapper that silently drops ARIA is a defect.
* **Contrast minimums.** 4.5:1 normal text, 3:1 large text and UI components. Enforcement is **mechanical**: every colour token carries `contrast_requirement` in its `ai_context`, so CI reads the requirement from `tokens.json` rather than relying on review.
* **Never colour alone.** Selected, error, and indeterminate states pair colour with an icon, glyph, or position change.
* **Motion respects preference.** `prefers-reduced-motion` reduces or removes transitions; no animation is load-bearing for comprehension.
* **Open question.** Audit depth beyond the automated baseline — whether manual screen-reader passes are added — is **OQ-4** in the [backlog register](04-BACKLOG.md#open-questions--blockers) and must be resolved before v1.0.

---

## Micro-interactions & Animation

* **Durations.** `--sys-motion-duration-short` (250ms) for state and affordance changes; `--sys-motion-duration-long` (750ms) reserved for larger surface transitions such as Dialog entry. *Deviation from the template's 150–300ms guidance is deliberate and recorded:* the short token sits at the top of that band and the long token intentionally exceeds it, because Dialog and Progress transitions read as abrupt at 300ms.
* **Easing.** `--sys-motion-easing` (`ease-in-out`) as the standard curve. Components do not define bespoke curves; a new curve is a token proposal, not a local override.
* **Feedback is immediate.** Every user action produces visual feedback within one frame — the state overlay applies on `:hover`/`:active` directly rather than waiting on JavaScript, so feedback survives slow scripts.
* **Ripple is optional and additive.** It layers on the state overlay; a component without Ripple is still fully expressive of its state.
* **Motion never carries information alone.** Removing all animation (via `prefers-reduced-motion`) must leave the interface fully comprehensible.

---

## Changelog

- **2026-07-25** — Initial draft. Authored during the Zero Two One migration to complete the cohesive PRD/EDD/TDD set required by `021 qa`; no prior EDD existed. Personas inherited from PRD §5; state matrix and motion values drawn from `packages/variables/scss/_css-tokens.scss`; a11y baseline from PRD §7.5.
