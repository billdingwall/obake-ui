# Product Requirements Document: Obake UI

**Document Status:** Draft v0.3 (refined 2026-07-01)
**Target Release:** v1.0
**Product/Technical Lead:** Design Systems Architecture
**Related Docs:** [Technical Design](technical-design.md) · [Roadmap](roadmap.md)

## 1. Executive Summary

Obake UI is a flexible, modular, and deeply AI-integrated design system engineered to eliminate the traditional boundary between design tools and front-end codebases. Built on a framework-agnostic foundation of SCSS and Web Components, its core differentiator is **direction**: production code is the single source of truth that generates the Figma library, the documentation, and the context AI assistants consume — with drift between every surface continuously measured and reported. An AI-readable token architecture, a dedicated CLI, and strictly enforced SUIT CSS naming make compliance verifiable for humans and machines alike. v1.0 delivers code-to-design synchronization; fully bi-directional workflows (design edits arriving as reviewable PRs) are a later exploratory phase.

## 2. Problem Statement

The most expensive friction point in modern product development is **drift** — the inevitable divergence between what exists in Figma and what lives in the codebase.

Today, designers build components in Figma and developers manually translate them into code. When updates occur on either end, the other system instantly becomes legacy. This manual translation is slow, error-prone, and scales poorly. Compounding the problem: as AI coding assistants become integral to development workflows, legacy design systems lack the explicit semantic structure LLMs need to confidently generate compliant code — so AI output drifts from the design system just as designs drift from code.

## 3. The Proposal

### What Obake UI Is

Obake UI is a framework-agnostic design system, distributed as npm packages, that treats **code as the single source of truth** for both the product and the design tool. It consists of five coordinated parts:

1. **A styling foundation** — three-tier design tokens, utility classes, and ~20 components built in strict SUIT CSS, consumable by any stack (React, Vue, vanilla) with zero runtime dependencies.
2. **A machine-readable layer** — every token, component, and status is published as flat-file data (`tokens.json`, `manifest.json`, drift reports) with metadata written for LLM consumption.
3. **An enforcement toolchain** — the Obake CLI lints naming and token usage, so "compliant" is a verifiable state, not a style-guide aspiration.
4. **Packaged AI Skills** — context files that teach any AI assistant to generate compliant components zero-shot.
5. **A Figma pipeline** — a plugin that *generates* the Figma library from production CSS and keeps it updated on every merge, plus a companion docs plugin that surfaces component functionality and foundational styles/variables inside Figma.

### Why It's Different

Every existing approach to the drift problem runs in the same direction: design-to-code. Figma Dev Mode, handoff tools, and design-to-code generators all treat Figma as the origin and code as the output — which means the moment code evolves (a bugfix, a refactor, an AI-generated feature), the design file is stale again. Obake UI inverts the pipeline:

- **Code generates design, not the reverse.** The Figma library is a *build artifact* of production CSS. Designers can't be looking at stale components, because their components are compiled from what actually ships.
- **AI-native, not AI-retrofitted.** Naming conventions, token metadata, and documentation aren't merely tolerant of LLM consumption — they're designed for it. Most design systems document for humans and hope AI copes; Obake UI publishes machine-readable artifacts as first-class deliverables.
- **Conventions are enforced, not suggested.** Because the CLI can verify SUIT and token compliance mechanically, both human and AI contributions are held to the same testable standard — which is what makes the sync and generation guarantees trustworthy.
- **Everything is a flat file.** Tokens, manifests, docs, and drift status are version-controlled plain files (Markdown/JSON/YAML) — diffable, greppable, portable, and readable by any tool or agent without an API.

### Value Proposition

| Audience | Value |
|---|---|
| **Designers** | A Figma library that maintains itself and always reflects production reality — zero manual library upkeep, no more designing against stale components |
| **Developers** | A predictable, framework-agnostic CSS architecture with no lock-in, plus AI assistants that generate correct design-system code on the first try |
| **AI agents** | Explicit, verifiable structure: the system can be learned from flat files and compliance can be confirmed by a linter, enabling reliable zero-shot generation |
| **The organization** | The design-to-code translation loop — the slowest, most error-prone step in shipping UI — is eliminated; design, code, docs, and AI output stay in provable sync from one source of truth |

In short: **Obake UI turns the design system from a document people try to follow into an artifact machines keep true.**

## 4. Goals & Non-Goals

### Goals (v1.0)
1. Ship a framework-agnostic CSS + Web Components library that any stack (React, Vue, vanilla) can consume from npm.
2. Ship an AI-readable token dictionary (`tokens.json`) and packaged AI Skills that enable zero-shot generation of compliant components by LLM agents.
3. Ship a CLI (`obake build` / `lint` / `manifest`) that enforces the conventions the AI depends on.
4. Ship the code-to-Figma pipeline (Obake Figma Plugin) so the Figma library is generated from, and kept in sync with, production CSS.
5. Ship automated documentation covering every layer of the system, generated from the same source-of-truth artifacts as the code and Figma sync — so docs cannot drift.

### Non-Goals (v1.0)
- **No JavaScript framework bindings.** No React/Vue/Svelte wrapper packages; Web Components are the interactivity layer.
- **No runtime CSS dependencies.** The styling layer is CSS-only; no CSS-in-JS.
- **No namespace-prefixed class names.** Unprefixed SUIT CSS PascalCase is the v1 convention; a prefix strategy (e.g., `.obk-Button`) is deferred to v2.
- **No design-to-code sync in v1.** Figma → codebase (auto-generated PRs) is a Phase 4 exploration, not a v1.0 commitment.
- **No visual theme builder or Figma variables editor UI.** Theming is done in code.
- **No CMS or database-backed documentation.** All documentation lives as flat files (Markdown, JSON, YAML) in the repository.

## 5. Target Audience & Use Cases

This system serves three human roles and one machine role — and treats the machine as a first-class user, not an afterthought:

| Persona | Need | Primary Interface |
|---|---|---|
| **UX/UI Designers** | A Figma library that perfectly reflects production constraints and capabilities, without manual maintenance | Obake Figma Plugin + generated Figma library |
| **Front-End Developers** | A framework-agnostic CSS architecture that is modular, predictable, and easy to consume in any stack | npm packages, docs site, CLI |
| **AI Agents & Coding Assistants** | Explicitly structured, semantic tokens and naming conventions to accurately generate components, refactor codebases, and validate design QA | `tokens.json`, `manifest.json`, AI Skills |
| **Design System Maintainers** | Adding or evolving a component should be one act (write the SCSS + pattern) with every downstream surface — manifest, docs, Figma, AI context — following mechanically, and gates that catch what they forget | CLI, lint gates, drift dashboard |

### Representative user stories
- *As a developer,* I install `@obake-ui/components`, drop in `.Button--filled` markup or `<obake-button>`, and get a themed, accessible component with no framework lock-in.
- *As a developer using an AI assistant,* I prompt "create a user profile card" and the assistant — loaded with Obake AI Skills — produces SUIT-compliant HTML/SCSS using only valid `--sys-*`/`--comp-*` tokens, passing `obake lint` on the first try.
- *As a designer,* when a PR changing component CSS merges, my Figma library updates automatically within minutes; I never work against stale components.
- *As a maintainer,* I add a component by writing its SCSS partial and HTML pattern; lint validates it, the manifest picks it up, the docs page generates, and Figma sync includes it — the system tells me what's missing (via failed gates) instead of relying on my memory of a release checklist.
- *As a designer (Phase 4),* I restructure a component in a Figma sandbox and the change arrives as a reviewable PR for developers.

## 6. Core Principles

- **Code as the Source of Truth:** Code is what ships to users. Structured HTML/CSS is the genesis point for Figma components — not the other way around.
- **Framework Agnosticism:** Standard web technologies only (SCSS, utility classes, vanilla Custom Elements) so any tech stack can consume the system.
- **AI-Native Readability:** Tokens, classes, and component structures are verbose, explicitly relational, and documented inline so LLMs can map relationships without human inference.
- **Predictable Modularity:** Strict SUIT CSS adherence ensures component isolation and prevents specificity wars.

## 7. Scope & Deliverables

### 7.1 Packages & Products

v1.0 ships as npm packages from a monorepo (see [Technical Design §1](technical-design.md) for architecture detail):

| Package | Deliverable | Priority |
|---|---|---|
| `@obake-ui/variables` | Three-tier design tokens (`--ref-*` → `--sys-*` → `--comp-*`), light/dark themes, fonts, Sass API, AI-readable `tokens.json` | P0 |
| `@obake-ui/utilities` | Utility classes (`u-*`), CSS reset, base typography | P0 |
| `@obake-ui/components` | The v1 component set (§7.2) as SUIT CSS + Web Component wrappers, auto-generated `manifest.json` | P0 |
| `@obake-ui/cli` | `obake build`, `obake lint` (SUIT validation), `obake manifest`, Figma sync commands | P0 (Figma sync: P1) |
| `@obake-ui/ai-skills` | Packaged LLM context: component generation, token lookup, design QA | P0 |
| Obake Figma Plugin | Code-to-Figma generation and CI-triggered sync | P1 (Phase 3) |
| Obake Figma Docs Plugin | In-Figma documentation surface: component functionality (variants, states, usage) and foundational elements (styles, variables, tokens), read from the same flat-file artifacts as the docs site | P1 (Phase 3) |
| Documentation site | Automated VitePress documentation covering all aspects of the system, generated from `manifest.json`, `tokens.json`, and package sources (see §11) | P0 |

### 7.2 v1 Component Set

The v1 set follows the Material 3 component vocabulary (as a design reference only — never a code dependency), plus two custom extensions. Per-component build status is tracked in the [roadmap](roadmap.md).

| Category | Components |
|---|---|
| **Actions** | Button, Icon Button, FAB |
| **Selection & Input** | Checkbox, Radio, Switch, Select, Slider, Text Field, Chips |
| **Navigation** | Tabs, Menu |
| **Containment** | Dialog, List, Divider |
| **Communication** | Progress, Tooltip*, Avatar* |
| **Primitives & Effects** | Icon, Elevation, Focus Ring, Ripple |

\* Custom extensions beyond the M3 spec.

Anything outside this set (data tables, date pickers, navigation drawers, toasts) is out of scope for v1.0 and enters through the contribution process (§7.4).

### 7.3 Component Definition of Done

A component is *shipped* only when every box is checked — and each check is enforced by a gate, not a checklist:

| Criterion | Enforced by |
|---|---|
| SUIT CSS classes, consuming only `--comp-*` → `--sys-*` tokens (no deprecated bridge variables) | `obake lint` |
| Static HTML pattern registered in `manifest.json` | `obake manifest` |
| Web Component wrapper (interactive components), Light DOM, applying the identical classes as the static pattern | `obake lint` parity check |
| Accessibility baseline (§7.5): keyboard operable, visible focus, ARIA per the applicable WAI-ARIA pattern, AA contrast | CI a11y checks + review |
| Renders correctly in both light and dark themes | Visual check in docs examples |
| Generated docs page with live example | Docs coverage enforcement |
| Figma parity: master component + variants generated, drift-clean (Phase 3 onward) | Drift check |

### 7.4 Contribution & Change Model

- **New components:** proposal (use case + M3/pattern reference) → build to the Definition of Done → ships in the next minor release. The gates are the review; a PR that passes all of §7.3 is presumed mergeable.
- **Token changes:** additive changes (new tokens) are minor releases. Renames and removals are major releases and must ship with deprecation aliases for one major cycle (see Open Questions §17.3 for the propagation mechanism).
- **Breaking changes:** anything that alters a published class name, token name, or Web Component attribute is a major release — the naming *is* the API.

### 7.5 Accessibility Baseline

Every shipped component meets **WCAG 2.1 AA** as a floor: full keyboard operability, visible focus indication (the Focus Ring primitive), ARIA roles/states per the applicable [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/) pattern, and AA contrast — which is checkable mechanically because every color token carries a `contrast_requirement` in its `ai_context`. Accessibility is part of the Definition of Done (§7.3), not a post-launch audit. What remains open is audit depth beyond the baseline (§17.4).

## 8. System Architecture (Summary)

Authoritative detail lives in the [Technical Design](technical-design.md); this section covers only what shapes the product.

### 8.1 Touchpoint Map

How the system's surfaces connect. Solid arrows are generation flows (always downstream of code); dashed lines are the drift checks that verify each surface pair stays in agreement.

```mermaid
graph TB
    AI["AI agents<br/>(AI Skills + obake lint)"]

    subgraph CODE["Codebase — single source of truth"]
        COMP["Code components<br/>(SUIT CSS + Web Components)"]
        ART["Flat-file artifacts<br/>tokens.json · manifest.json"]
    end

    DOCS["Documentation site<br/>(generated Markdown)"]
    FIGMA["Figma component library<br/>(components, styles, variables)"]
    FDOC["Figma docs plugin"]

    AI -->|"zero-shot generation<br/>& refactors"| COMP
    ART -->|"context"| AI
    COMP -->|"build"| ART
    ART -->|"docs pipeline"| DOCS
    ART -->|"sync plugin"| FIGMA
    DOCS ---|"same documentation corpus"| FDOC
    FDOC -->|"renders docs &<br/>drift state inside"| FIGMA

    COMP <-.->|"drift check"| FIGMA
    COMP <-.->|"drift check"| DOCS
    FIGMA <-.->|"drift check"| DOCS
```

The three drift checks write to `drift-report.json`, which is published back through both documentation surfaces (docs site dashboard and Figma docs plugin) — so drift status is itself part of the documentation loop (§11.3, §12).

### 8.2 SCSS & Component Structure

Obake UI is a layered SCSS architecture built on CSS custom properties, organized as two nested progressions: a **token architecture** (how values flow) inside a **composition architecture** (how UI is assembled).

#### Token architecture: reference → system → component

| Tier | Prefix | Theme-aware | Rule |
|---|---|---|---|
| **Reference** | `--ref-*` | No | Raw palette and scales (color ramps, type scale, spacing grid). Never points at another token. |
| **System** | `--sys-*` | Yes (light/dark) | Semantic roles (`color-primary`, `color-on-surface`). Always points at `--ref-*`. |
| **Component** | `--comp-*` | Inherited | Scoped per component (`--comp-button-*`). Always points at `--sys-*`. |

Every visual property in a component resolves through this chain, which is what makes runtime theming, Figma variable mapping, and AI token lookup all mechanical rather than interpretive.

#### Composition architecture: tokens → styles → components → sections → templates

| Layer | Contents | Delivered as |
|---|---|---|
| **Tokens** | Three-tier custom properties above | `@obake-ui/variables` (CSS + `tokens.json`) |
| **Styles** | CSS reset, base typography, utility classes (`u-*`) | `@obake-ui/utilities` |
| **Components** | SUIT CSS blocks with Web Component wrappers (Light DOM, no Shadow DOM, no Lit) | `@obake-ui/components` (CSS + structured HTML patterns) |
| **Sections** | Compositions of components into page regions — navigation, hero, card grids, forms | Documented HTML patterns (no additional CSS package) |
| **Templates** | Full-page layouts assembled from sections | Documented HTML patterns + AI Skills prototyping targets |

The lower three layers ship as packaged CSS; sections and templates are *pattern layers* — documented compositions that the docs site demonstrates and the AI Skills use as assembly vocabulary for rapid prototyping (§9). They add no new CSS, which keeps the styling surface small while giving humans and AI a shared language for building whole pages.

### 8.3 SUIT CSS Naming
To ensure complete predictability for both human developers and AI assistants, Obake UI strictly enforces **SUIT CSS** naming. This prevents style leakage and makes DOM relationships instantly parseable.

| Pattern Type | Syntax | Example | Description |
|---|---|---|---|
| **Component** | `ComponentName` | `.Button` | Root of the component (unprefixed PascalCase) |
| **Descendant** | `ComponentName-descendant` | `.Button-icon` | A node nested inside the component |
| **Modifier** | `ComponentName--modifier` | `.Button--filled` | A variant of the base component |
| **State** | `is-state` | `.is-active` | A boolean state applied via JS |
| **Utility** | `u-utilityName` | `.u-textCenter` | Low-level structural traits |

### 8.4 AI-Readable Token Architecture
Traditional design tokens use deep, abstract nesting that AI models struggle to contextualize. Alongside the three-tier CSS pipeline (§8.2), the build emits a parallel flattened `tokens.json` dictionary where every token carries metadata for LLM consumption:

```json
{
  "obake-color-primary": {
    "value": "#006879",
    "type": "color",
    "description": "Primary brand color for interactive surfaces.",
    "ai_context": {
      "element": "Global",
      "variant": "Default",
      "interaction": "Rest",
      "contrast_requirement": "WCAG AA against on-primary (#FFFFFF)"
    }
  }
}
```

### 8.5 Theming Model

Theming is a contract defined by the token tiers, and the tier a consumer overrides determines the blast radius:

- **Built-in themes:** Light is the default; dark ships via `[data-theme="dark"]`, which remaps `--sys-*` roles to different `--ref-*` values. No component CSS changes between themes — ever.
- **Custom themes:** A consumer themes the system by overriding `--sys-*` custom properties (brand-wide) or `--comp-*` properties (single component). `--ref-*` values are regenerated, not overridden — the palette derives from seed colors via HCT color generation, keeping tonal relationships and contrast intact.
- **The invariant:** components consume only `--comp-*` → `--sys-*`. This is what makes theming purely a runtime CSS concern (no rebuild, no JavaScript) and what lets the Figma sync represent themes as Figma variable modes.

## 9. AI & Automation Workflows

Obake UI provides a toolchain that automates the heavy lifting of component creation and synchronization.

- **Obake CLI:** Compiles SCSS, validates SUIT CSS naming, packages the JSON token outputs, and connects to Figma. Linting is the enforcement layer that makes the AI accuracy metric (§12) measurable.
- **AI Skills / Prompts:** Pre-packaged system prompts and context files loadable into AI workflows (Claude Code, GitHub Copilot, Gemini). They instruct the AI exactly how to assemble new HTML/SCSS using Obake tokens and SUIT CSS rules, targeting zero-shot generation of compliant code.
- **Component Generation Pipeline:** A developer prompts an AI to "create a user profile card"; the AI, using Obake Skills, outputs SUIT-compliant HTML/CSS, and the Obake CLI parses the new structure to prepare it for Figma sync. Alternatively, a designer creates a basic component design in Figma and prompts the pipeline to fill out the implementation details.
- **Rapid Prototyping:** AI tools are increasingly effective at building prototypes but lack context on a team's brand or design system. Obake UI's structured CSS and Figma mapping give LLMs the tooling to convert requirements, wireframes, or polished designs into coded prototypes built on the Obake UI libraries — assembling up the composition layers (components → sections → templates, §8.2).
- **Automated Documentation:** Documentation is a product of the same automation chain, not a separate authoring effort. When an AI-generated component merges, the manifest picks it up, the docs pipeline emits its page, and the Figma docs plugin surfaces it to designers — no human documentation step. AI assistants also participate upstream: they author the `description` and `ai_context` metadata that `obake lint` enforces, and they consume the resulting artifacts (`tokens.json`, `manifest.json`, `llms.txt`) as their own context, closing the loop between generating the system and learning it (§11).

## 10. Figma Integration Strategy

Drift elimination relies on the custom **Obake Figma Plugin** (Phase 3):

1. **Parse:** The plugin ingests the structured HTML, compiled CSS variables, and the AI-readable `tokens.json` directly from the repository.
2. **Translate:** It maps SUIT CSS structures to Figma concepts — `.ComponentName` becomes a Master Component, `.ComponentName--modifier` becomes a Component Variant, `.ComponentName-descendant` becomes nested Auto Layout layers.
3. **Generate:** It programmatically draws frames, applies linked token styles (colors, typography, spacing), and configures Auto Layout to mirror CSS Flexbox/Grid properties.
4. **Sync:** When a CSS update merges to the main branch, CI triggers the plugin pipeline to detect the delta and update the Figma library, so designers always work against production reality.

### Documentation Inside Figma

A companion **Obake Figma Docs Plugin** brings the documentation to designers where they work, so they never have to leave Figma to understand what a component actually does in production:

- **Component documentation:** Selecting a synced component surfaces its functionality — available variants and modifiers, interactive states, usage guidance, and the Web Component API behind it — drawn from `manifest.json` and the generated docs.
- **Foundational elements:** Browsable reference for styles and variables — the token tiers, their values and light/dark behavior, and the `ai_context` descriptions explaining when to use each — drawn from `tokens.json`.
- **Drift awareness:** The plugin shows each component's current sync state from `drift-report.json`, so a designer knows immediately if the component they're using has drifted from code.

The docs plugin is read-only and consumes the same flat-file artifacts (§11.1) as the documentation site — it is another renderer of the single documentation corpus, not a second source of truth.

## 11. Automated Documentation

Documentation follows the same principle as the Figma pipeline: **generated from source, never hand-synchronized**. Hand-written docs are the third drift surface (after Figma and AI output); Obake UI eliminates it by deriving documentation from the same machine-readable artifacts that drive the rest of the system.

### 11.1 Flat-File Principle

The entire documentation system — sources, generated pages, and status data — is manageable as a flat file system of open formats (Markdown, JSON, YAML). No CMS, no database, no proprietary authoring tool.

- **Storage:** Every documentation artifact is a plain file in the repository: authored guides as Markdown, generated references as Markdown emitted by the build, structured data as JSON/YAML (`tokens.json`, `manifest.json`, drift reports, frontmatter metadata).
- **Consequences:** Docs are version-controlled, diffable in PRs, greppable, and editable in any editor. The VitePress site is a *renderer* of these files, not their home — the files remain useful (and consumable by AI agents with standard file tools) even with no site running.
- **Portability:** If the site generator is ever replaced, the documentation corpus carries over unchanged; nothing about the docs is coupled to VitePress beyond rendering.

### 11.2 Generation Pipeline

- **Sources of truth:** `manifest.json` (components), `tokens.json` (tokens with `ai_context`), SCSS sources (utilities), CLI command definitions, AI Skills package contents, and CI drift reports (`drift-report.json`, Phase 3).
- **Generator:** The docs site (VitePress) builds its pages from these artifacts at build time (extending the existing `site/scripts/generate-pages.mjs` pipeline), emitting Markdown per the flat-file principle. Adding a component or token to the system produces its documentation page with no separate authoring step.
- **CI:** Docs rebuild and deploy on every merge to the main branch — the same trigger as the Figma sync — so code, Figma, and docs update in a single motion.
- **Coverage enforcement:** The docs build fails if any manifest entry, token, utility class, or CLI command lacks a generated page or required descriptive metadata. Missing descriptions are treated as lint errors at the source (e.g., a token without a `description` fails `obake lint`), keeping quality pressure on the artifacts rather than the docs.

### 11.3 Coverage Requirements (all aspects of the system)

| Area | Generated From | Contents | Priority |
|---|---|---|---|
| **Design tokens** | `tokens.json` | Reference for all three tiers (`--ref-*` / `--sys-*` / `--comp-*`) with values, light/dark previews, descriptions, and `ai_context`; deprecation notices for retired tokens | P0 |
| **Components** | `manifest.json` + SCSS | Per-component page: live interactive example, static HTML pattern, SUIT class API (block/descendants/modifiers/states), consumed `--comp-*` tokens, Web Component attributes/events, refactor status, drift status badge (Phase 3) | P0 |
| **Utilities** | `@obake-ui/utilities` SCSS | Every `u-*` class with rendered example and emitted CSS | P0 |
| **Theming** | `tokens.json` + variables package | Tier architecture, light/dark mechanics (`[data-theme]`), how to build a custom theme | P0 |
| **CLI** | `@obake-ui/cli` command definitions | Command reference (`build`, `lint`, `manifest`, Figma sync), flags, exit codes, CI recipes | P0 |
| **AI Skills** | `@obake-ui/ai-skills` package | What each skill does, how to load it per assistant (Claude Code, Copilot, Gemini), example prompts and expected output | P0 |
| **Getting started / architecture** | Authored (thin layer) | Install, package overview, build order, contribution conventions — the only hand-written pages, kept minimal | P0 |
| **Figma plugins** | Plugin manifests + authored | Install and usage for both plugins: sync workflow, SUIT→Figma mapping reference, docs-plugin browsing, troubleshooting | P1 (Phase 3) |
| **Drift status** | CI drift reports (`drift-report.json`) | Drift dashboard page covering all three surface pairs — code ↔ Figma, code ↔ docs, Figma ↔ docs — with per-component and per-token sync state (in sync / drifted / not yet synced), last successful sync timestamp, and current variance vs the < 5% target; per-component badges on component pages | P1 (Phase 3) |

### 11.4 Dual-Audience Output

Documentation serves the same dual-human, single-machine audience as the rest of the system:

- **Developers** get the rendered VitePress site with live examples.
- **Designers** get the same documentation inside Figma via the Obake Figma Docs Plugin (§10) — component functionality, styles, and variables rendered from the identical artifacts.
- **AI agents** get the underlying artifacts themselves — `tokens.json`, `manifest.json`, `drift-report.json`, and AI Skills files are the machine-readable documentation, shipped inside the npm packages (or repo, for CI reports) so assistants can consume them offline without scraping the site. A generated `llms.txt` index on the docs site points agents at these artifacts. This means an AI agent can answer "is Button in sync with Figma?" by reading a flat file — no API call, no dashboard scraping.

### 11.5 Personal Dashboard (v2 candidate)

A personalized dashboard baked into the docs site, bringing **drift reports** and **library usage** together per consumer: which Obake components and tokens a user's projects actually use, current drift affecting *those specific items*, and adoption trends over time — "your slice of the system," rather than the global view the v1 drift dashboard (§11.3) provides.

Deferred to v2 deliberately: it introduces the system's first stateful concerns (identity, per-project usage data) into an otherwise static, flat-file site. If built, the flat-file principle still applies to the data layer — usage reports would be produced as JSON by the CLI scanning consuming repos in CI, with the dashboard as a personalized *renderer* over those files, not a database-backed service. Prerequisites and the usage-data source are tracked in Open Questions (§17).

## 12. Drift Definition & Success Metrics

### 12.1 Defining Drift

Drift is measured at two levels: **between touchpoints** (do Figma, Code, and Docs agree with each other?) and **within touchpoints** (is each surface internally consistent with its own rules?). Inter-touchpoint drift is caught by scheduled CI checks; intra-touchpoint drift is caught earlier, by build-time gates (`obake lint`, docs coverage enforcement). All results land in `drift-report.json`.

**Between touchpoints (inter-surface drift)**

| Surface pair | What is compared | Example drift | Detected by |
|---|---|---|---|
| **Code ↔ Figma** | Token values (compiled CSS custom properties vs Figma variables/styles); component structure (SUIT blocks/modifiers vs Figma components/variants) | A Figma variable holds a stale hex; a `--modifier` exists in CSS with no matching Figma variant | Weekly CI drift check via Figma API |
| **Code ↔ Docs** | Artifact versions the docs site was built from vs current published packages; coverage of shipped components/tokens | Docs built from an older `tokens.json`; a merged component with no docs page | Docs build check + weekly CI drift check |
| **Figma ↔ Docs** | Figma library version vs the version the docs describe | Docs show variants the published library doesn't have yet | Weekly CI drift check (derived from the two checks above) |

**Within touchpoints (intra-surface drift)**

| Touchpoint · Aspect | What is checked | Example drift | Detected by |
|---|---|---|---|
| **Code · Tokens** | Tier pointing rules (`--comp-*` → `--sys-*` → `--ref-*`); metadata completeness; deprecated usage | A `--comp-*` token pointing at a raw hex; a token missing `description`/`ai_context`; lingering `$cu-*` bridge usage | `obake lint` (build-time) |
| **Code · Components** | SUIT CSS compliance; manifest freshness vs SCSS source; Web Component parity with static HTML pattern | A class not following `ComponentName-descendant`; a component present in SCSS but absent from `manifest.json` | `obake lint` + manifest generation |
| **Figma · Library** | Component/style bindings to synced variables | A component fill detached from its library variable; a local style shadowing a synced one | Sync plugin validation pass |
| **Docs · Site** | Page coverage; internal references | A manifest entry with no generated page; a broken cross-link to a renamed token | Docs coverage enforcement (build fails) |

### 12.2 Success Metrics

| Metric | Target | Definition & Measurement |
|---|---|---|
| **Drift** | < 5% variance per surface pair; zero intra-surface drift at build time | Measured per the taxonomy in §12.1. Inter-surface variance = % of compared tokens/components in a pair that don't match, checked weekly in CI. Intra-surface drift is a hard gate: lint and docs-coverage failures block merge, so it cannot accumulate. Results are written to `drift-report.json` and published on the docs drift dashboard (§11.3). |
| **AI Generation Accuracy** | ≥ 95% first-pass rate | % of AI-generated components (from a fixed benchmark prompt suite run against the AI Skills) that pass `obake lint` (SUIT + token validation) with zero edits. Measured per release. |
| **Time to Sync** | < 2 minutes | Elapsed time from PR merge to the corresponding Figma library update completing. |
| **Adoption** | Baseline in first 90 days post-launch | npm downloads of `@obake-ui/*` packages and count of consuming repositories. For internal pilot apps: % of new UI built with SUIT-compliant Obake components (target 100% of new features). |
| **Documentation Coverage** | 100%, enforced in CI | % of components, tokens, utilities, and CLI commands with a generated docs page and populated descriptions. The docs build fails below 100%, so this metric is a gate, not a dashboard. |

> Note: v1.0 establishes baselines for adoption; hard adoption targets apply only to pilot applications where usage is mandated.

## 13. Risks & Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| CSS → Figma fidelity gap (Auto Layout cannot express all Flexbox/Grid behavior) | Generated Figma components look "off," designers lose trust | Constrain v1 components to layout patterns Auto Layout can express; document known unsupported properties; fidelity test suite per component |
| Figma Plugin API limits / breaking changes | Sync pipeline breaks silently | Version-pin plugin API usage; drift metric doubles as a sync health check; alert on failed sync runs |
| AI accuracy below target | Core value prop ("zero-shot compliant generation") unproven | Benchmark suite from Phase 2 onward; iterate skills content before publicizing the claim; lint as a hard backstop |
| Bi-directional sync conflicts (Phase 4) | Designer edits and code edits collide | Explicitly scoped as an experimental sandbox with PR review as the merge gate — code remains the source of truth |
| Component refactor debt (legacy components still on deprecated `$cu-*`/BEM naming) | Inconsistent library undermines the "predictable for AI" promise | Refactor tracked per-component in the [roadmap](roadmap.md); `obake lint` gates new work; v1.0 release criteria require 100% SUIT compliance |
| Generated docs are complete but unhelpful (accurate reference, no guidance) | Coverage metric reads 100% while developers still can't onboard | Descriptions enforced at the artifact level (`obake lint` fails empty metadata); thin authored layer (§11.3) owns narrative guides; docs usability reviewed each phase gate |

## 14. Assumptions & Dependencies

- **Figma:** Plugin API and REST API remain available at current capability levels; a Figma org/team license for shared libraries.
- **Tooling:** Dart Sass (with `pkg:` importer) is the only build dependency; Node.js LTS for the CLI.
- **Browser baseline:** Evergreen browsers (last two major versions of Chrome, Edge, Firefox, Safari). The system requires native CSS custom properties, `color-mix()`, and Custom Elements — all Baseline-stable — and ships no polyfills.
- **Reference spec:** Material 3 is a design reference only — never a code dependency.
- **AI landscape:** Target AI assistants (Claude Code, Copilot, Gemini) continue to support project-level context/skill files.

## 15. Release Criteria (v1.0)

1. Every component in the v1 set (§7.2) meets the full Definition of Done (§7.3), including the accessibility baseline (§7.5).
2. All shipped code passes `obake lint` (100% SUIT CSS + three-tier token compliance; no deprecated `$cu-*`/`$su-*`/`$tu-*` usage).
3. `tokens.json` covers 100% of runtime tokens with populated `ai_context` metadata.
4. AI generation benchmark ≥ 95% first-pass lint rate.
5. Figma plugin generates the full component library from code, and CI sync completes in < 2 minutes.
6. Automated documentation covers all aspects of the system (tokens, components, utilities, theming, CLI, AI Skills) with live examples, generated from `manifest.json` / `tokens.json` per §11, with coverage enforcement passing in CI.
7. All `@obake-ui/*` packages published to npm with semver versioning.

## 16. Roadmap

Phases, timelines, objectives, and exit criteria live in the [Roadmap](roadmap.md); granular epics, tasks, owners, and acceptance criteria live in the [Project Management Tracker](project-management.md). Together they are the single source of truth for delivery tracking (as [Technical Design](technical-design.md) is for architecture).

## 17. Open Questions

1. **Distribution of AI Skills:** Do skills ship purely as npm-packaged context files, or also as a hosted MCP server / registry entries for one-click install into assistants?
2. **Figma sync granularity:** Does a merged PR update only changed components, or regenerate the full library? (Affects the < 2-minute target at scale.)
3. **Versioning contract:** How do breaking token renames propagate to Figma libraries and downstream consumers — codemods, deprecation aliases, or major-version gates?
4. **Accessibility beyond the baseline:** WCAG 2.1 AA per component is now the Definition-of-Done floor (§7.5). What remains open: is the CI check automated-only (axe-core class tooling catches ~40% of issues), or does each component also get a manual audit (screen reader passes, high-contrast mode) before v1.0?
5. **Namespace prefix (v2):** Trigger condition for revisiting the unprefixed class decision — first reported collision in a consuming app?
6. **Versioned documentation:** Does the docs site serve one version (latest) at v1.0, or per-major-version docs from launch? Single-version is simpler; multi-version becomes necessary the moment a breaking release ships.
7. **One Figma plugin or two:** Do the sync plugin and the docs plugin ship as separate plugins or as one plugin with two modes? Separate keeps the read-only docs experience installable by every designer without sync permissions; combined is less to install and maintain.
8. **Personal dashboard data source (v2):** Where does library-usage data come from — an `obake` CLI scan run in consuming repos' CI (opt-in, flat-file reports), npm download stats (coarse, no per-component detail), or runtime telemetry (rich, but a privacy and trust cost a design system shouldn't pay lightly)? And what identity layer personalizes a static site without violating the no-database non-goal?
