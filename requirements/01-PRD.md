# Product Requirements Document: Obake UI

**Document Status:** Draft v0.5 (refined 2026-07-02 — aligned with Technical Design v2.1, Roadmap, and Project Management Tracker)
**Target Release:** v1.0
**Product/Technical Lead:** Design Systems Architecture
**Related Docs:** [Technical Design](03-TDD.md) · [Roadmap](05-ROADMAP.md) · [Project Management Tracker](04-BACKLOG.md)

> **Document hierarchy.** This PRD is the North Star: it defines *what* ships, *why*, and *how success is measured* — and every requirement in it is written to be testable. The [Technical Design](03-TDD.md) defines *how* (architecture, pipelines, schemas); the [Roadmap](05-ROADMAP.md) defines *when* (four phases, §16); the [Project Management Tracker](04-BACKLOG.md) defines *who and in what order* (epics whose acceptance criteria are drawn directly from this document's Definition of Done (§7.3), accessibility baseline (§7.5), and success metrics (§12)). **Open questions are tracked exclusively in the tracker's [Open Questions & Blockers register](04-BACKLOG.md#open-questions--blockers)**, mapped to the roadmap phases they block — neither this document nor the Technical Design carries its own open-questions list.

## 1. Executive Summary

Obake UI is a flexible, modular, and deeply AI-integrated design system engineered to eliminate the traditional boundary between design tools and front-end codebases. Built on a framework-agnostic foundation of SCSS and Web Components, its core differentiator is **direction**: production code is the single source of truth that generates the Figma library, the documentation, and the context AI assistants consume — with drift between every surface continuously measured and reported.

Three load-bearing mechanisms make that promise operational rather than aspirational:

1. **An AI-native token dictionary.** One generator run (`generate-tokens.mjs`) emits the three-tier CSS custom properties (`--ref-*` → `--sys-*` → `--comp-*`) *and* a flattened `tokens.json` atomically, so the CSS and the AI dictionary can never disagree. Every token self-describes with `description`, `ai_context` (element, variant, interaction, contrast requirement), and an explicit `points_at` field that lets an LLM — or the Figma sync, or the docs generator — walk the tier chain from data alone, without parsing SCSS.
2. **Mechanical enforcement via the Obake CLI.** `obake lint` validates SUIT CSS naming, token-tier pointing rules, metadata completeness, manifest freshness, and Web Component class parity as **merge-blocking CI gates**. "Compliant" is a verifiable build state, not a style-guide aspiration — and human and AI contributions pass through exactly the same gates.
3. **Automated CI Figma sync.** Every merge to main triggers a delta sync that upserts only changed variables and components into the Figma library — variables before components, published as one atomic library version — inside a **< 2-minute budget**, with a drift check run immediately after publish.

Two surfaces make the system *tangible and tunable* at a glance: a **centralized SCSS theme config** (`_theme.config.scss`) that turns whole-brand custom theming into a single-file change while preserving the full three-tier token architecture, and a generated **Kitchen Sink prototype** — one static page rendering every variable, style, and component at once, in light and dark, including a preview of any theme config.

Obake UI is also **built the way it expects to be consumed**: delivery is executed by AI coding agents — Claude Code as the primary implementation agent, Google Antigravity for browser-verified work, and GitHub Copilot/Speckit for spec-driven task decomposition — with the human leads acting as accountable reviewers. Every agent-authored PR passes the same gates the system publishes for its consumers, so the enforcement pipeline is proven on the system's own development before any external team relies on it.

For each core persona, this dissolves a specific manual burden: the **developer** stops hand-translating designs and gets AI assistants that generate lint-passing code zero-shot; the **designer** stops hand-maintaining a Figma library and works against components compiled from what actually ships; the **documentation writer** stops hand-synchronizing references and curates a thin authored layer over a corpus the build generates and coverage-gates.

v1.0 delivers code-to-design synchronization; fully bi-directional workflows (design edits arriving as reviewable PRs) are a later exploratory phase.

## 2. Problem Statement

The most expensive friction point in modern product development is **drift** — the inevitable divergence between what exists in Figma and what lives in the codebase.

Today, teams maintain at least three hand-synchronized copies of the same truth:

- **Developers** manually translate Figma components into code. Every design update makes the code legacy; every code refactor makes the design file legacy.
- **Designers** manually maintain the Figma library. It reflects production reality only as of the last time someone found the hours to update it.
- **Documentation writers** manually keep references in step with both. Docs are reliably the first surface to fall behind, because nothing fails when they do.

This manual translation loop is slow, error-prone, and scales with headcount rather than tooling. Compounding the problem: as AI coding assistants become integral to development workflows, legacy design systems lack the explicit semantic structure LLMs need to confidently generate compliant code — so AI output drifts from the design system just as designs drift from code, and no gate exists to catch either.

## 3. The Proposal

### What Obake UI Is

Obake UI is a framework-agnostic design system, distributed as npm packages, that treats **code as the single source of truth** for the product, the design tool, and the documentation. It consists of five coordinated parts:

1. **A styling foundation** — three-tier design tokens, utility classes, and ~20 components built in strict SUIT CSS, consumable by any stack (React, Vue, vanilla) with zero runtime dependencies — plus a centralized SCSS theme config (`_theme.config.scss`) that makes a whole-brand custom theme a single-file change without touching the tier architecture.
2. **A machine-readable layer** — every token, component, and sync status is published as flat-file data (`tokens.json`, `manifest.json`, `drift-report.json`) with metadata written for LLM consumption. `manifest.json` is generated by parsing the SCSS selectors and Web Component sources themselves — one registry consumed by five systems (docs, Kitchen Sink, Figma sync, AI Skills, drift checks).
3. **An enforcement toolchain** — the Obake CLI (`obake build` / `lint` / `manifest` / `prototype` / `figma-sync`) lints naming, token usage, metadata, and wrapper parity, so "compliant" is a verifiable state enforced at merge, not a style-guide aspiration.
4. **Packaged AI Skills** — three context skills (Component Generation, Token Lookup, Design QA) that teach any AI assistant to generate compliant components zero-shot, benchmarked per release against the linter.
5. **A Figma pipeline** — a plugin that *generates* the Figma library from production CSS through a deterministic parse → translate → generate → validate pipeline and keeps it updated on every merge, plus a companion docs plugin that renders component functionality, foundational styles/variables, and drift state inside Figma.

### Why It's Different

Every existing approach to the drift problem runs in the same direction: design-to-code. Figma Dev Mode, handoff tools, and design-to-code generators all treat Figma as the origin and code as the output — which means the moment code evolves (a bugfix, a refactor, an AI-generated feature), the design file is stale again. Obake UI inverts the pipeline:

- **Code generates design, not the reverse.** The Figma library is a *build artifact* of production CSS. Designers can't be looking at stale components, because their components are compiled from what actually ships — and re-running the generator against the same artifacts is idempotent.
- **AI-native, not AI-retrofitted.** Naming conventions, token metadata, and documentation aren't merely tolerant of LLM consumption — they're designed for it. Most design systems document for humans and hope AI copes; Obake UI publishes machine-readable artifacts as first-class deliverables and enforces their completeness at build time.
- **Conventions are enforced, not suggested.** Because the CLI verifies SUIT and token compliance mechanically, both human and AI contributions are held to the same testable standard — which is what makes the sync and generation guarantees trustworthy.
- **Everything is a flat file.** Tokens, manifests, docs, and drift status are version-controlled plain files (Markdown/JSON/YAML) — diffable, greppable, portable, and readable by any tool or agent without an API.
- **Built by its own target users.** The delivery team is AI coding agents operating through the published toolchain and gates (§9). If the pipeline cannot support agents building the system, that failure surfaces during development — not after adoption.

### Value Proposition

| Audience | Pain Today | Obake UI Value |
|---|---|---|
| **Developers** (Code) | Hand-translating designs; AI assistants that guess at conventions | A predictable, framework-agnostic CSS architecture with no lock-in; AI assistants loaded with Obake Skills generate lint-passing design-system code on the first try; a one-file theme config for brand customization |
| **Designers** (Figma) | Hand-maintaining a library that is stale the moment code changes | A Figma library that maintains itself — generated from production CSS, re-synced within 2 minutes of every merge, with drift state visible on every component — plus a Kitchen Sink page showing the whole living system at once |
| **Documentation Writers** (Docs) | Hand-synchronizing references that nothing forces to stay current | References, examples, the Kitchen Sink, and API tables generated from `manifest.json`/`tokens.json` with 100% coverage enforced as a build gate; the writer authors only the thin narrative layer |
| **AI agents** | No semantic structure to learn from; no way to verify output | Explicit, verifiable structure: the system is learnable from flat files (`tokens.json`, `manifest.json`, `llms.txt`) and compliance is confirmable by `obake lint`, enabling reliable zero-shot generation |
| **The organization** | The design-to-code translation loop — the slowest, most error-prone step in shipping UI | The loop is eliminated; design, code, docs, and AI output stay in provable sync from one source of truth, measured weekly |

In short: **Obake UI turns the design system from a document people try to follow into an artifact machines keep true.**

## 4. Goals & Non-Goals

### Goals (v1.0)

Each goal maps directly to epics in the [Project Management Tracker](04-BACKLOG.md); the tracker's acceptance criteria are the test of these goals, not a restatement of them.

1. **Machine-readable token foundation with one-file theming** — ship the three-tier token system with light/dark theming, the AI-readable `tokens.json` (with `ai_context`, `points_at`, and metadata enforcement) emitted atomically with the CSS by a single generator run, and the centralized SCSS theme config (`_theme.config.scss`) as the supported compile-time override layer for custom themes. *(Epic 1)*
2. **Mechanical compliance** — ship `obake lint` with its full rule set (SUIT naming, token-tier pointing, deprecated-bridge ban, metadata, manifest freshness, Web Component class parity, theme-config key validation) wired into CI as a merge-blocking gate, and refactor 100% of v1 components to the canonical unprefixed SUIT CSS + `--comp-*` pattern. *(Epics 2–3)*
3. **A consumable component library** — ship the v1 component set (§7.2) to the full Definition of Done (§7.3), including Light DOM Web Component wrappers with class parity and the CI-enforced accessibility baseline (§7.5), consumable by any stack from npm. *(Epics 5–6, 9)*
4. **Measurable zero-shot AI generation** — ship `@obake-ui/ai-skills` (Component Generation, Token Lookup, Design QA) plus a fixed benchmark prompt suite scored per release, targeting ≥ 95% first-pass `obake lint` rate. *(Epic 7)*
5. **Automated, coverage-gated documentation with a holistic prototype** — ship the VitePress documentation site generated from `manifest.json`, `tokens.json`, and package sources, with a `docs/coverage` gate that fails the build on any undocumented entry, a generated `llms.txt` agent index, deploy-on-merge, and the generated **Kitchen Sink prototype**: a single static page rendering all variables, styles, and components at once. *(Epics 4, 8)*
6. **Code-to-Figma pipeline with drift reporting** — ship the Obake Figma Plugin (parse → translate → generate → validate), the merge-triggered CI delta sync inside a < 2-minute budget, the read-only Figma Docs Plugin, and drift measurement across all three surface pairs writing `drift-report.json`. *(Epics 10–13)*
7. **AI-agent-first delivery** — establish and operate the agent delivery environment (Claude Code, Google Antigravity, GitHub Copilot/Speckit) so that implementation across all epics is executed by AI agents through the enforcement pipeline, with human leads as accountable reviewers — proving the gates on the system's own development. *(Epic 0)*

### Non-Goals (v1.0)

- **No JavaScript framework bindings.** No React/Vue/Svelte wrapper packages; Web Components are the interactivity layer.
- **No runtime CSS dependencies.** The styling layer is CSS-only; no CSS-in-JS.
- **No namespace-prefixed class names.** Unprefixed SUIT CSS PascalCase is the v1 convention; a prefix strategy (e.g., `.obk-Button`) is deferred to v2 (tracker OQ-5).
- **No design-to-code sync in v1.** Figma → codebase (auto-generated PRs) is a Phase 4 exploration, not a v1.0 commitment.
- **No visual theme builder or Figma variables editor UI.** Theming is done in code — the theme config file (§8.5) is the supported surface.
- **No CMS or database-backed documentation.** All documentation lives as flat files (Markdown, JSON, YAML) in the repository.

## 5. Target Audience & Use Cases

The system serves three human personas — each owning one delivery domain in the [Project Management Tracker](04-BACKLOG.md) — and one machine persona, treated as a first-class user rather than an afterthought. Under the AI-agent-first delivery model, the human personas are *accountable leads* who scope, review, and merge; the implementing "developers" are the AI agents themselves:

| Persona | Tracker Domain | Need | Primary Interface |
|---|---|---|---|
| **Front-End Developers** (Principal Design Systems Engineer) | **Code** | A framework-agnostic CSS architecture that is modular, predictable, and easy to consume in any stack — with conventions a machine can verify | npm packages, `obake` CLI, docs site, Kitchen Sink |
| **UX/UI Designers** (Principal Design Systems Designer) | **Figma** | A Figma library that perfectly reflects production constraints and capabilities, without manual maintenance — plus documentation and drift state without leaving Figma | Obake Figma Plugin + generated library, Figma Docs Plugin |
| **Documentation Writers** (Technical Docs Writer) | **Docs** | Complete, always-current references generated from source artifacts, so authoring effort goes into narrative guidance rather than synchronization | Docs pipeline, generated references, Kitchen Sink, coverage gate, drift dashboard |
| **AI Agents & Coding Assistants** | Delivery + consumption | Explicitly structured, semantic tokens and naming conventions to accurately generate components, refactor codebases, and validate design QA — both as consumers of the published system and as its primary implementers (Epic 0) | `tokens.json`, `manifest.json`, `drift-report.json`, AI Skills, `llms.txt`, CLAUDE.md |

Design system maintainers span all three domains: adding or evolving a component should be one act (write the SCSS + pattern) with every downstream surface — manifest, docs, Kitchen Sink, Figma, AI context — following mechanically, and gates that catch what they forget.

### Representative user stories

- *As a developer,* I install `@obake-ui/components`, drop in `.Button--filled` markup or `<obake-button variant="filled">`, and get a themed, accessible component with no framework lock-in.
- *As a developer using an AI assistant,* I prompt "create a user profile card" and the assistant — loaded with Obake AI Skills — produces SUIT-compliant HTML/SCSS using only valid `--sys-*`/`--comp-*` tokens, passing `obake lint` on the first try.
- *As a brand/consuming team,* I create a custom theme by editing a single SCSS config file — seed colors, typefaces, role overrides — and the build regenerates a consistent theme across the CSS, `tokens.json`, docs, and Figma variables, which I preview on the Kitchen Sink before shipping.
- *As a designer or stakeholder,* I open the Kitchen Sink prototype and see the entire design system — every token, utility, and component in every variant and state — on one page, toggleable between light and dark, so I get a holistic sense of the system without clicking through dozens of docs pages.
- *As a designer,* when a PR changing component CSS merges, my Figma library updates automatically within two minutes; I never work against stale components, and a drift badge tells me if anything is out of sync.
- *As a documentation writer,* a merged component appears on the docs site and the Kitchen Sink with its live example, SUIT class API, consumed tokens, and Web Component API — generated, not authored — and the build fails if any entry lacks a page, so I spend my time on getting-started guides and usage narrative.
- *As an accountable lead,* I hand a tracker task to the delivery agents: Speckit turns its acceptance criteria into an executable spec, Claude Code implements it, the gate pipeline verifies it, and I review a PR that has already passed lint, build, and coverage — my job is judgment, not typing.
- *As a designer (Phase 4),* I restructure a component in a Figma sandbox and the change arrives as a reviewable, lint-passing PR for developers.

## 6. Core Principles

- **Code as the Source of Truth:** Code is what ships to users. Structured HTML/CSS is the genesis point for Figma components — not the other way around.
- **Everything Downstream Is Generated:** The build emits machine-readable flat files, and every downstream surface — docs site, Kitchen Sink, Figma library, Figma docs plugin, AI context — is a renderer of those files. Nothing is hand-synchronized; anything hand-synchronized would drift.
- **Compliance Is Mechanical:** Strict SUIT CSS adherence and token-tier rules are enforced by `obake lint` as merge-blocking gates, ensuring component isolation, preventing specificity wars, and holding human and AI contributions to the same testable standard.
- **Framework Agnosticism:** Standard web technologies only (SCSS, utility classes, vanilla Custom Elements) so any tech stack can consume the system.
- **AI-Native Readability:** Tokens, classes, and component structures are verbose, explicitly relational (`points_at`, `ai_context`), and documented inline so LLMs can map relationships without human inference.
- **Dogfooded Delivery:** The system is built by the AI agents it targets, through the toolchain it ships. Every guarantee made to consumers (zero-shot generation, mechanical gates, generated surfaces) is exercised daily by the delivery process itself.

## 7. Scope & Deliverables

### 7.1 Packages & Products

v1.0 ships as npm packages from a monorepo (see [Technical Design §2](03-TDD.md) for architecture detail). Every deliverable maps to one or more epics in the [Project Management Tracker](04-BACKLOG.md):

| Package | Deliverable | Priority | Epic(s) |
|---|---|---|---|
| `@obake-ui/variables` | Three-tier design tokens (`--ref-*` → `--sys-*` → `--comp-*`), light/dark themes, fonts, Sass API, AI-readable `tokens.json` with `ai_context`/`points_at`, and the centralized theme config (`_theme.config.scss`) override layer | P0 | 1 |
| `@obake-ui/utilities` | Utility classes (`u-*`), CSS reset, base typography | P0 | 1 |
| `@obake-ui/components` | The v1 component set (§7.2) as SUIT CSS + Web Component wrappers, auto-generated `manifest.json` | P0 | 3, 5, 6 |
| `@obake-ui/cli` | `obake build` (incl. `--theme`), `obake lint` (full rule set), `obake manifest` (freshness gate), `obake prototype` (Kitchen Sink), `obake figma-sync` | P0 (Figma sync: P1) | 2, 11 |
| `@obake-ui/ai-skills` | Packaged LLM context: Component Generation, Token Lookup, Design QA + generation benchmark suite | P0 | 7 |
| **Kitchen Sink prototype** | Generated single-page static prototype (`kitchen-sink.html`) rendering all variables, styles, and components at once — light/dark toggle, theme-config preview — linked from the docs site and usable standalone | P0 | 4, 8 |
| Obake Figma Plugin | Code-to-Figma generation (parse → translate → generate → validate) and CI-triggered delta sync | P1 (Phase 3) | 10, 11 |
| Obake Figma Docs Plugin | Read-only in-Figma documentation renderer: component functionality (variants, states, usage, WC API), foundational styles/variables, drift badges — from the same flat-file corpus as the docs site | P1 (Phase 3) | 13 |
| Documentation site | Automated VitePress documentation covering all aspects of the system, generated from `manifest.json`, `tokens.json`, and package sources with coverage enforcement (§11) | P0 | 4, 8, 12 |
| AI agent delivery environment | Operational agent workflow — Claude Code (implementation), Google Antigravity (browser-verified tasks), GitHub Copilot/Speckit (spec-driven decomposition) — executing all epics through the enforcement pipeline | P0 (internal) | 0 |

### 7.2 v1 Component Set

The v1 set follows the Material 3 component vocabulary (as a design reference only — never a code dependency), plus two custom extensions. Per-component build status is tracked in the [roadmap](05-ROADMAP.md) and [Technical Design §10](03-TDD.md).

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

### 7.3 Component Definition of Done — Non-Negotiable

A component is *shipped* only when every criterion below is met. **This Definition of Done is a non-negotiable product requirement**: it is the acceptance-criteria vocabulary of the [Project Management Tracker](04-BACKLOG.md) (referenced there as "DoD items 1–7"), and each item is enforced by a named gate, not a checklist. The numbering below is canonical and must not be reordered.

| # | Criterion | Enforced by |
|---|---|---|
| 1 | SUIT CSS classes, consuming only `--comp-*` → `--sys-*` tokens (no deprecated bridge variables) | `obake lint` (`suit/*`, `tokens/*` rules) |
| 2 | Static HTML pattern registered in `manifest.json` | `obake manifest` (`manifest/fresh`) |
| 3 | Web Component wrapper (interactive components), Light DOM, applying the identical classes as the static pattern | `wc/class-parity` lint rule |
| 4 | Accessibility baseline (§7.5): keyboard operable, visible focus, ARIA per the applicable WAI-ARIA pattern, AA contrast | CI a11y checks + review |
| 5 | Renders correctly in both light and dark themes | Kitchen Sink prototype (light/dark toggle) — the component appears there mechanically via `manifest.json`, so the visual check has a guaranteed surface |
| 6 | Generated docs page with live example | `docs/coverage` build gate |
| 7 | Figma parity: master component + variants generated, drift-clean (Phase 3 onward) | Drift check (`drift-report.json`) |

Phasing: items 1–2 and 5 land per component in Phase 1 (refactor), items 3–4 and 6 in Phase 2, item 7 in Phase 3 — the phase structure in §16 is the DoD unrolled across the delivery timeline.

### 7.4 Contribution & Change Model

- **New components:** proposal (use case + M3/pattern reference) → build to the Definition of Done → ships in the next minor release. The gates are the review; a PR that passes all of §7.3 is presumed mergeable.
- **Token changes:** additive changes (new tokens) are minor releases. Renames and removals are major releases and must ship with deprecation aliases for one major cycle (propagation mechanism tracked as OQ-3 in the [tracker register](04-BACKLOG.md#open-questions--blockers)). This change model is encoded in release tooling (Epic 9), not left to reviewer memory.
- **Theme config changes:** adding config keys is minor; renaming or removing keys is breaking (the config file is consumer-facing API surface, like class and token names).
- **Breaking changes:** anything that alters a published class name, token name, theme config key, or Web Component attribute is a major release — the naming *is* the API.

### 7.5 Accessibility Baseline — Non-Negotiable

Every shipped component meets **WCAG 2.1 AA** as a floor: full keyboard operability, visible focus indication (the Focus Ring primitive), ARIA roles/states per the applicable [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/) pattern, and AA contrast. Contrast is checkable *mechanically* because every color token carries a `contrast_requirement` in its `ai_context` — the CI check reads it from `tokens.json` rather than relying on human review.

**This baseline is a non-negotiable product requirement.** It is DoD item 4, it drives the acceptance criteria of Epic 6 in the [Project Management Tracker](04-BACKLOG.md), and a component failing keyboard traversal or AA contrast fails CI. Accessibility is part of the Definition of Done (§7.3), not a post-launch audit. Audit depth beyond the baseline (automated-only vs added manual screen-reader passes) is tracked as OQ-4 in the tracker register and must be resolved before v1.0.

## 8. System Architecture (Summary)

Authoritative detail lives in the [Technical Design](03-TDD.md); this section covers only what shapes the product.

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
    KS["Kitchen Sink prototype<br/>(single static page)"]
    FIGMA["Figma component library<br/>(components, styles, variables)"]
    FDOC["Figma docs plugin"]

    AI -->|"zero-shot generation<br/>& refactors"| COMP
    ART -->|"context"| AI
    COMP -->|"build"| ART
    ART -->|"docs pipeline"| DOCS
    ART -->|"prototype generator"| KS
    ART -->|"sync plugin"| FIGMA
    DOCS ---|"same documentation corpus"| FDOC
    FDOC -->|"renders docs &<br/>drift state inside"| FIGMA

    COMP <-.->|"drift check"| FIGMA
    COMP <-.->|"drift check"| DOCS
    FIGMA <-.->|"drift check"| DOCS
```

The three drift checks write to `drift-report.json`, which is published back through both documentation surfaces (docs site dashboard and Figma docs plugin) — so drift status is itself part of the documentation loop (§11.3, §12). The Kitchen Sink is generated from the same artifacts as the docs site, so it cannot drift independently.

### 8.2 SCSS & Component Structure

Obake UI is a layered SCSS architecture built on CSS custom properties, organized as two nested progressions: a **token architecture** (how values flow) inside a **composition architecture** (how UI is assembled).

#### Token architecture: reference → system → component

| Tier | Prefix | Theme-aware | Rule |
|---|---|---|---|
| **Reference** | `--ref-*` | No | Raw palette and scales (color ramps, type scale, spacing grid), generated from seed colors via HCT. Never points at another token. |
| **System** | `--sys-*` | Yes (light/dark) | Semantic roles (`color-primary`, `color-on-surface`). Always points at `--ref-*`. |
| **Component** | `--comp-*` | Inherited | Scoped per component (`--comp-button-*`). Always points at `--sys-*` — enforced by the `tokens/comp-points-sys` lint rule. |

Every visual property in a component resolves through this chain, which is what makes runtime theming, Figma variable mapping, and AI token lookup all mechanical rather than interpretive. The chain is not just a convention in CSS — it is *reified as data*: each entry in `tokens.json` carries a `points_at` field, so any consumer can walk `--comp-*` → `--sys-*` → `--ref-*` to a raw value without parsing SCSS (§8.4).

#### Composition architecture: tokens → styles → components → sections → templates

| Layer | Contents | Delivered as |
|---|---|---|
| **Tokens** | Three-tier custom properties above (+ theme config override layer) | `@obake-ui/variables` (CSS + `tokens.json`) |
| **Styles** | CSS reset, base typography, utility classes (`u-*`) | `@obake-ui/utilities` |
| **Components** | SUIT CSS blocks with Web Component wrappers (Light DOM, no Shadow DOM, no Lit) | `@obake-ui/components` (CSS + structured HTML patterns + `manifest.json`) |
| **Sections** | Compositions of components into page regions — navigation, hero, card grids, forms | Documented HTML patterns (no additional CSS package) |
| **Templates** | Full-page layouts assembled from sections | Documented HTML patterns + AI Skills prototyping targets |

The lower three layers ship as packaged CSS; sections and templates are *pattern layers* — documented compositions that the docs site demonstrates and the AI Skills use as assembly vocabulary for rapid prototyping (§9). They add no new CSS, which keeps the styling surface small while giving humans and AI a shared language for building whole pages.

### 8.3 SUIT CSS Naming — Enforced, Not Suggested

To ensure complete predictability for both human developers and AI assistants, Obake UI strictly enforces **SUIT CSS** naming. This prevents style leakage and makes DOM relationships instantly parseable. Every pattern below is backed by a named `obake lint` rule ([Technical Design §5.2](03-TDD.md)) that blocks merge on violation:

| Pattern Type | Syntax | Example | Enforcing rule |
|---|---|---|---|
| **Component** | `ComponentName` | `.Button` | `suit/block-name` (unprefixed PascalCase) |
| **Descendant** | `ComponentName-descendant` | `.Button-icon` | `suit/descendant` |
| **Modifier** | `ComponentName--modifier` | `.Button--filled` | `suit/modifier` |
| **State** | `is-state` | `.is-active` | `suit/state` (never styled bare — only scoped, e.g. `.Button.is-disabled`) |
| **Utility** | `u-utilityName` | `.u-textCenter` | `suit/no-utilities-in-components` (utilities package only) |

Because the naming is machine-parseable, it is also machine-*translatable*: the manifest generator derives each component's class API from its selectors, and the Figma plugin maps the same structures onto Figma concepts (§10).

### 8.4 AI-Readable Token Architecture

Traditional design tokens use deep, abstract nesting that AI models struggle to contextualize. Alongside the three-tier CSS pipeline (§8.2), a **single generator run emits both representations atomically** — the SCSS custom-property partial and a flattened `tokens.json` dictionary — so the CSS and the AI dictionary can never disagree, and there is no separate "export tokens" step to forget. A token definition missing `description` or `ai_context` fails generation (`tokens/metadata-required`), so incomplete metadata can never reach either output.

Each entry is self-describing, with the tier chain explicit in data:

```json
{
  "obake-color-primary": {
    "value": "#006879",
    "type": "color",
    "tier": "sys",
    "css_property": "--sys-color-primary",
    "points_at": "--ref-palette-primary-40",
    "dark_value": "#55d6f3",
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

`points_at` drives four consumers directly: AI token lookup (resolve a design intent to a raw value from data alone), the Figma sync's variable alias graph (§10), the docs generator's per-component token tables, and the Kitchen Sink's token panels. `contrast_requirement` makes the AA contrast check (§7.5) mechanical. When a theme config is applied (§8.5), the themed values flow into `tokens.json` in the same run — so every downstream consumer reflects the theme with zero extra steps.

### 8.5 Theming Model

Theming is a contract defined by the token tiers, and the surface a consumer uses determines the blast radius. The system retains its full three-tier variable library and structure under every theming path — theming changes the *values* custom properties hold, never how components consume them.

| Surface | Mechanism | Scope | When |
|---|---|---|---|
| **Theme config file** (`_theme.config.scss`) | Centralized SCSS variable config: seed values (colors, typefaces, scale bases) plus explicit `--sys-*`/`--comp-*` role override maps, applied via `@use "pkg:@obake-ui/variables" with (…)` or `obake build --theme <file>` | Whole brand — one file generates a complete custom theme across CSS, `tokens.json`, docs, Kitchen Sink, and (Phase 3) Figma variables | Build time |
| **`--sys-*` runtime override** | CSS custom property redeclaration | Brand-wide, at runtime, no rebuild | Runtime |
| **`--comp-*` runtime override** | CSS custom property redeclaration | Single component | Runtime |

- **Built-in themes:** Light is the default; dark ships via `[data-theme="dark"]`, which remaps `--sys-*` roles to different `--ref-*` values. No component CSS changes between themes — ever.
- **Theme config mechanics:** seed overrides regenerate the `--ref-*` palette via HCT color generation (`@material/material-color-utilities`), keeping tonal relationships and contrast intact; role overrides re-emit `--sys-*`/`--comp-*` values after the base declarations. Unknown config keys fail the build (`theme/valid-keys` lint rule). See [Technical Design §3.6](03-TDD.md) for the full mechanism.
- **Not the deprecated bridge:** the theme config is emphatically *not* a return of the retired `$cu-*`/`$su-*`/`$tu-*` compile-time bridge — no component ever references a Sass variable. Components consume only `var(--comp-*)` → `var(--sys-*)`, enforced by `tokens/comp-points-sys`.
- **The invariant:** because components consume only the custom-property chain, theming remains a pure CSS concern, and the Figma sync represents themes **one-to-one as Figma variable modes** (§10): switching a frame's mode from Light to Dark re-themes every component instance with zero component edits — the exact behavior `[data-theme="dark"]` produces at runtime.
- **Color states** use `color-mix(in srgb, var(--sys-...), black N%)` — never compile-time `scaleColor()` — so state colors stay runtime-themeable (`tokens/no-scale-color`).

### 8.6 Enforcement Pipeline

Lint is the load-bearing wall of the product promise: the Figma sync, docs coverage, and AI generation guarantees are only trustworthy because compliance is machine-checked before merge. Every PR — human- or AI-authored — passes the same gate sequence:

```mermaid
graph LR
    DEV["PR opened<br/>(agent or human author)"]
    LINT["obake lint<br/>(SUIT + tokens + parity)"]
    BUILD["obake build<br/>(Sass compile + token &<br/>manifest generation)"]
    DOCSGATE["docs build<br/>(coverage enforcement<br/>+ Kitchen Sink freshness)"]
    MERGE["merge to main"]
    POST["post-merge pipeline<br/>(docs deploy + Figma sync)"]

    DEV --> LINT --> BUILD --> DOCSGATE --> MERGE --> POST
```

This symmetry — identical gates for agent and human authors — is what makes the ≥ 95% AI accuracy metric (§12.2) *measurable*: "accurate" is defined as "passes these gates with zero edits." It is also what makes the AI-agent-first delivery model (§9) safe: agents cannot merge non-compliant work any more than humans can. Intra-surface drift (§12.1) is thereby prevented at merge time rather than monitored after the fact.

## 9. AI & Automation Workflows

Obake UI provides a toolchain that automates the heavy lifting of component creation and synchronization — and that same toolchain is how the system itself is delivered.

- **Obake CLI:** Compiles SCSS in dependency order, validates SUIT CSS naming and token rules, generates the JSON artifacts and the Kitchen Sink prototype, and connects to Figma (`obake figma-sync`, CI-invoked). Linting is the enforcement layer that makes the AI accuracy metric (§12) measurable.
- **AI Skills:** `@obake-ui/ai-skills` packages three skills loadable into AI workflows (Claude Code, GitHub Copilot, Gemini):
  - **Component Generation** — assemble SUIT-compliant HTML/SCSS for a described component, composing up the section/template pattern layers (§8.2) for prototyping; consumes `tokens.json` + `manifest.json`.
  - **Token Lookup** — resolve a design intent ("hovered primary action background") to the correct token via `ai_context` fields.
  - **Design QA** — validate existing markup/styles against the dictionary and the lint rule set; explain violations.
- **The zero-shot generation loop:** A developer prompts an AI to "create a user profile card"; the AI reads `tokens.json` and `manifest.json` as context, outputs SUIT-compliant HTML/SCSS using only valid tokens, and `obake lint` verifies it — pass on the first try is a benchmark success; failures feed rule-named violations back to the assistant. The loop is closed: the AI **reads** the artifacts, **writes** code the linter verifies, and the merged result **regenerates** the artifacts the next generation reads.
- **Generation benchmark:** A fixed benchmark prompt suite runs this loop per release, scoring first-pass `obake lint` rate against the ≥ 95% target; below-target results are itemized by failed rule to drive skill iteration (Epic 7).
- **AI-Agent-First Delivery (Epic 0):** The system's own construction runs through the same loop. Three agent tools are the primary "developers" of record in the [Project Management Tracker](04-BACKLOG.md):
  - **Claude Code** — primary implementation agent; operates on repository instructions in `CLAUDE.md`, executes tracker tasks end-to-end (code, pre-flight `obake lint`/`obake build`, PR).
  - **Google Antigravity** — agent-first IDE used for work requiring browser verification: docs site rendering, Kitchen Sink visual checks across light/dark and theme configs, Figma plugin UI walkthroughs.
  - **GitHub Copilot / Speckit** — spec-driven development: Speckit converts epic acceptance criteria (drawn from this PRD's DoD and metrics) into executable task specs; Copilot provides in-editor assistance and PR review annotations.
  The human domain leads (Code, Figma, Docs) scope specs and review/merge; the gates (§8.6) are the agents' verification harness. See [Technical Design §6.4](03-TDD.md) for the workflow.
- **Rapid Prototyping:** Obake UI's structured CSS and Figma mapping give LLMs the tooling to convert requirements, wireframes, or polished designs into coded prototypes built on the Obake libraries — assembling up the composition layers (components → sections → templates). The Kitchen Sink doubles as the visual vocabulary reference for this: everything an agent can compose with is visible on one page.
- **Automated Documentation:** Documentation is a product of the same automation chain, not a separate authoring effort. When an AI-generated component merges, the manifest picks it up, the docs pipeline emits its page, the Kitchen Sink regenerates, and the Figma docs plugin surfaces it to designers — no human documentation step. AI assistants also participate upstream: they author the `description` and `ai_context` metadata that `tokens/metadata-required` enforces, and they consume the resulting artifacts (`tokens.json`, `manifest.json`, `llms.txt`) as their own context — the machine documents the system it builds (§11).

## 10. Figma Integration Strategy

Drift elimination relies on the custom **Obake Figma Plugin** (Phase 3) — a *deterministic renderer*: flat files in, Figma library out. It holds no state of its own; re-running it against the same artifacts is idempotent. The plugin runs a four-stage pipeline ([Technical Design §7](03-TDD.md)):

1. **Parse:** Ingest and validate the artifacts directly from the repository — `manifest.json`, `tokens.json`, and compiled `dist/*.css`.
2. **Translate:** Map SUIT CSS structures to Figma concepts mechanically:

   | Code concept | Figma concept |
   |---|---|
   | `.ComponentName` (block) | Main (master) Component |
   | `.ComponentName--modifier` set | Component Variants (variant property per modifier axis) |
   | `.is-state` | Variant property `state` (e.g., `default / disabled`) |
   | `.ComponentName-descendant` | Named child layer inside Auto Layout |
   | Flexbox/Grid properties | Auto Layout (direction, gap, padding, sizing) |
   | `--ref-*` / `--sys-*` / `--comp-*` tiers | Variable collections **Ref** (single mode) / **Sys** (Light + Dark modes) / **Comp** (aliases into Sys) |
   | `--sys-typescale-*` | Figma Text Styles |

   The `points_at` field in `tokens.json` drives the variable alias graph directly — the plugin never re-derives tier relationships from CSS. Because components never bind a Ref variable directly (enforced in CSS by lint, in Figma by the validation stage), theme switching in Figma behaves exactly like `[data-theme]` at runtime (§8.5). Custom themes generated from a theme config map to additional modes on the Sys collection.
3. **Generate:** Programmatically draw frames, bind linked token variables (colors, typography, spacing), and configure Auto Layout to mirror CSS Flexbox/Grid properties.
4. **Validate:** A binding check fails the run on detached styles or unbound fills, so intra-Figma drift is caught at generation time.

**Fidelity constraint:** Auto Layout cannot express every Flexbox/Grid behavior. v1 components are constrained to Auto-Layout-expressible layout patterns; any property the plugin cannot translate is logged, never silently approximated (§13).

### CI Sync Workflow (< 2-minute budget)

When a PR merges to main, CI rebuilds the artifacts, computes the delta against the hash recorded at the last successful sync (skipping entirely if nothing changed), and dispatches only changed entities to the sync worker. Three design decisions protect the budget and the library's integrity:

- **Delta sync, not regeneration** — only changed variables/components are upserted (full regeneration remains a manual recovery command; delta edge cases tracked as OQ-2 in the [tracker register](04-BACKLOG.md#open-questions--blockers)).
- **Variables before components** — newly bound components never reference missing variables mid-sync.
- **Atomic publish, verified after** — upserts are staged and published as one library version; a failed sync leaves the library on the previous consistent version and alerts (stale-but-consistent beats partially-synced). The Code ↔ Figma drift check runs immediately post-publish as part of the sync job itself.

### Documentation Inside Figma

A companion **Obake Figma Docs Plugin** brings the documentation to designers where they work, so they never have to leave Figma to understand what a component actually does in production:

- **Component documentation:** Selecting a synced component surfaces its functionality — available variants and modifiers, interactive states, usage guidance, and the Web Component API behind it — drawn from `manifest.json` and the generated docs.
- **Foundational elements:** Browsable reference for styles and variables — the token tiers, their values and light/dark behavior, and the `ai_context` descriptions explaining when to use each — drawn from `tokens.json`.
- **Drift awareness:** The plugin shows each component's current sync state from `drift-report.json`, so a designer knows immediately if the component they're using has drifted from code.

The docs plugin is strictly read-only and consumes the same flat-file artifacts (§11.1) as the documentation site — it is another renderer of the single documentation corpus, not a second source of truth, and it accepts no edits. Whether it ships as a separate plugin or a mode of the sync plugin is tracked as OQ-7 in the tracker register.

## 11. Automated Documentation

Documentation follows the same principle as the Figma pipeline: **generated from source, never hand-synchronized**. Hand-written docs are the third drift surface (after Figma and AI output); Obake UI eliminates it by deriving documentation from the same machine-readable artifacts that drive the rest of the system. The Technical Docs Writer's role shifts from synchronization to curation: owning the pipeline, the thin authored layer, and the dashboards.

### 11.1 Flat-File Principle

The entire documentation system — sources, generated pages, and status data — is manageable as a flat file system of open formats (Markdown, JSON, YAML). No CMS, no database, no proprietary authoring tool.

- **Storage:** Every documentation artifact is a plain file in the repository: authored guides as Markdown, generated references as Markdown emitted by the build, structured data as JSON/YAML (`tokens.json`, `manifest.json`, drift reports, frontmatter metadata), and the Kitchen Sink as one self-contained static HTML file.
- **Consequences:** Docs are version-controlled, diffable in PRs, greppable, and editable in any editor. The VitePress site is a *renderer* of these files, not their home — the files remain useful (and consumable by AI agents with standard file tools) even with no site running. The Kitchen Sink opens directly in a browser with no server at all.
- **Portability:** If the site generator is ever replaced, the documentation corpus carries over unchanged; nothing about the docs is coupled to VitePress beyond rendering.

### 11.2 Generation Pipeline

- **Sources of truth:** `manifest.json` (components), `tokens.json` (tokens with `ai_context`), SCSS sources (utilities), CLI command definitions, AI Skills package contents, and CI drift reports (`drift-report.json`, Phase 3).
- **Generator:** The docs site (VitePress) builds its pages from these artifacts at build time, extending the existing `site/scripts/generate-pages.mjs` pipeline and emitting Markdown per the flat-file principle. `generate-pages.mjs` runs as a pre-build step: it reads `manifest.json`/`tokens.json`, emits one Markdown file per entry with structured frontmatter, and injects each component's pattern HTML into a live-example container; the VitePress sidebar is derived from the same manifest at config time, so navigation cannot miss a page the coverage gate requires (see [Technical Design §8.2](03-TDD.md)). Adding a component or token to the system produces its documentation page with no separate authoring step. Per-component pages compose live interactive example, static HTML pattern, SUIT class API, consumed `--comp-*` tokens (walked via `points_at`), Web Component attributes/events, refactor status, and (Phase 3) drift badge.
- **Kitchen Sink prototype:** `obake prototype` generates a single self-contained static page from the identical artifacts — every token (all three tiers, with resolved light/dark values), every `u-*` utility, and every component pattern with its full modifier/state matrix, on one page with a light/dark toggle. A `--theme` flag renders the page against a custom theme config for preview. Because it is generated wholly from `tokens.json` + `manifest.json` + utilities SCSS, a shipped entity *cannot* be missing from it.
- **CI:** Docs (and the Kitchen Sink) rebuild and deploy on every merge to the main branch — the same trigger as the Figma sync — so code, Figma, and docs update in a single motion.
- **Coverage enforcement (`docs/coverage`):** The docs build fails if any manifest entry, token, utility class, or CLI command lacks a generated page or required descriptive metadata, or if the Kitchen Sink was not regenerated in the current build — merging an undocumented component is *impossible*, not discouraged. Missing descriptions are caught even earlier, at the artifact level (`tokens/metadata-required` in `obake lint`), keeping quality pressure on the artifacts rather than the docs.

### 11.3 Coverage Requirements (all aspects of the system)

| Area | Generated From | Contents | Priority |
|---|---|---|---|
| **Design tokens** | `tokens.json` | Reference for all three tiers (`--ref-*` / `--sys-*` / `--comp-*`) with values, light/dark previews, descriptions, and `ai_context`; deprecation notices for retired tokens | P0 |
| **Components** | `manifest.json` + SCSS | Per-component page: live interactive example, static HTML pattern, SUIT class API (block/descendants/modifiers/states), consumed `--comp-*` tokens, Web Component attributes/events, refactor status, drift status badge (Phase 3) | P0 |
| **Kitchen Sink prototype** | `tokens.json` + `manifest.json` + utilities SCSS | Single static page rendering every token swatch/scale, every `u-*` utility, and every component pattern (full modifier/state matrix) at once; light/dark toggle; theme-config preview | P0 |
| **Utilities** | `@obake-ui/utilities` SCSS | Every `u-*` class with rendered example and emitted CSS | P0 |
| **Theming** | `tokens.json` + variables package | Tier architecture, light/dark mechanics (`[data-theme]`), the theme config file reference (every config key, its tier effect, and an example custom theme), runtime override guidance | P0 |
| **CLI** | `@obake-ui/cli` command definitions | Command reference (`build`, `lint`, `manifest`, `prototype`, `figma-sync`), flags, exit codes, CI recipes | P0 |
| **AI Skills** | `@obake-ui/ai-skills` package | What each skill does, how to load it per assistant (Claude Code, Copilot, Gemini), example prompts and expected output | P0 |
| **Getting started / architecture** | Authored (thin layer) | Install, package overview, build order, contribution conventions — the only hand-written pages, kept minimal | P0 |
| **Figma plugins** | Plugin manifests + authored | Install and usage for both plugins: sync workflow, SUIT→Figma mapping reference, docs-plugin browsing, troubleshooting | P1 (Phase 3) |
| **Drift status** | CI drift reports (`drift-report.json`) | Drift dashboard page covering all three surface pairs — code ↔ Figma, code ↔ docs, Figma ↔ docs — with per-component and per-token sync state (in sync / drifted / not yet synced), last successful sync timestamp, and current variance vs the < 5% target; per-component badges on component pages | P1 (Phase 3) |

### 11.4 Dual-Audience Output

Documentation serves the same dual-human, single-machine audience as the rest of the system — one corpus, multiple renderers:

- **Developers** get the rendered VitePress site with live examples, plus the Kitchen Sink for a whole-system view.
- **Designers** get the same documentation inside Figma via the Obake Figma Docs Plugin (§10) — component functionality, styles, and variables rendered from the identical artifacts — and the Kitchen Sink as the fastest holistic look at production reality.
- **AI agents** get the underlying artifacts themselves — `tokens.json`, `manifest.json`, `drift-report.json`, and AI Skills files are the machine-readable documentation, shipped inside the npm packages (or repo, for CI reports) so assistants can consume them offline without scraping the site. A generated `llms.txt` index on the docs site points agents at these artifacts. This means an AI agent can answer "is Button in sync with Figma?" by reading a flat file — no API call, no dashboard scraping.

### 11.5 Personal Dashboard (v2 candidate)

A personalized dashboard baked into the docs site, bringing **drift reports** and **library usage** together per consumer: which Obake components and tokens a user's projects actually use, current drift affecting *those specific items*, and adoption trends over time — "your slice of the system," rather than the global view the v1 drift dashboard (§11.3) provides.

Deferred to v2 deliberately: it introduces the system's first stateful concerns (identity, per-project usage data) into an otherwise static, flat-file site. If built, the flat-file principle still applies to the data layer — usage reports would be produced as JSON by the CLI scanning consuming repos in CI, with the dashboard as a personalized *renderer* over those files, not a database-backed service. Prerequisites and the usage-data source are tracked as OQ-8 in the [tracker register](04-BACKLOG.md#open-questions--blockers).

## 12. Drift Definition & Success Metrics

### 12.1 Defining Drift

Drift is measured at two levels: **between touchpoints** (do Figma, Code, and Docs agree with each other?) and **within touchpoints** (is each surface internally consistent with its own rules?). The two classes have deliberately different enforcement mechanics: intra-touchpoint drift is **prevented** by merge-blocking build gates and therefore cannot accumulate; inter-touchpoint drift is **measured** by scheduled CI checks (weekly + post-sync), because the surfaces update through independent mechanisms that can partially fail. All results land in `drift-report.json`.

**Between touchpoints (inter-surface drift — measured)**

| Surface pair | What is compared | Example drift | Detected by |
|---|---|---|---|
| **Code ↔ Figma** | Token values (compiled CSS custom properties vs Figma variables/styles, resolved per Light/Dark mode); component structure (SUIT blocks/modifiers vs Figma components/variants/bindings) | A Figma variable holds a stale hex; a `--modifier` exists in CSS with no matching Figma variant | Weekly + post-sync CI drift check via Figma REST API |
| **Code ↔ Docs** | Artifact content hashes the docs deploy embedded vs current published packages; coverage of shipped components/tokens | Docs built from an older `tokens.json`; a merged component with no docs page | Docs build check + weekly CI drift check |
| **Figma ↔ Docs** | Figma library version last synced vs the artifact version the docs were built from | Docs show variants the published library doesn't have yet | Weekly CI drift check (derived from the two checks above — reported separately because it is the pair designers actually experience) |

**Within touchpoints (intra-surface drift — prevented at merge)**

| Touchpoint · Aspect | What is checked | Example drift | Detected by |
|---|---|---|---|
| **Code · Tokens** | Tier pointing rules (`--comp-*` → `--sys-*` → `--ref-*`); metadata completeness; deprecated usage; theme config key validity | A `--comp-*` token pointing at a raw hex; a token missing `description`/`ai_context`; lingering `$cu-*` bridge usage; an unknown theme config key | `obake lint` (`tokens/*`, `theme/valid-keys`, build-time) |
| **Code · Components** | SUIT CSS compliance; manifest freshness vs SCSS source; Web Component parity with static HTML pattern | A class not following `ComponentName-descendant`; a component present in SCSS but absent from `manifest.json`; a wrapper emitting unregistered classes | `obake lint` (`suit/*`, `manifest/fresh`, `wc/class-parity`) |
| **Figma · Library** | Component/style bindings to synced variables | A component fill detached from its library variable; a component bound directly to a Ref variable | Sync plugin validation stage |
| **Docs · Site** | Page coverage; internal references; Kitchen Sink freshness | A manifest entry with no generated page; a broken cross-link to a renamed token; a stale Kitchen Sink build | `docs/coverage` (build fails) |

### 12.2 Success Metrics

These targets are product requirements, not aspirations — each is the acceptance criterion of a tracker epic and a v1.0 release criterion (§15). The [Project Management Tracker](04-BACKLOG.md) carries an explicit metric → acceptance-criteria map.

| Metric | Target | Definition & Measurement |
|---|---|---|
| **Drift** | < 5% variance per surface pair; zero intra-surface drift at build time | Measured per the taxonomy in §12.1. Inter-surface variance = % of compared tokens/components in a pair that don't match, checked weekly + post-sync in CI; any pair ≥ 5% alerts. Intra-surface drift is a hard gate: lint and docs-coverage failures block merge, so it cannot accumulate. Results are written to `drift-report.json` and published on the docs drift dashboard (§11.3) and in the Figma Docs Plugin. |
| **AI Generation Accuracy** | ≥ 95% first-pass rate | % of AI-generated components (from the fixed benchmark prompt suite run against the AI Skills) that pass `obake lint` (SUIT + token validation) with zero edits. Measured per release; below-target results itemized by failed lint rule to drive skill iteration. |
| **Time to Sync** | < 2 minutes | Elapsed time from PR merge to the corresponding atomic Figma library publish completing (delta sync; unchanged artifacts skip). A failed sync never counts as fast: it leaves the library on the previous consistent version and alerts. |
| **SUIT / Token Compliance** | 100%, enforced at merge | All shipped code passes the full `obake lint` rule set: zero deprecated `$cu-*`/`$su-*`/`$tu-*` usage, zero BEM/legacy naming, every `--comp-*` pointing at `--sys-*`, every token metadata-complete, every theme config key valid. A gate, not a dashboard. |
| **Documentation Coverage** | 100%, enforced in CI | % of components, tokens, utilities, and CLI commands with a generated docs page and populated descriptions, and 100% of manifest entries rendered on the Kitchen Sink. The docs build fails below 100%, so this metric is a gate, not a dashboard. |
| **Adoption** | Baseline in first 90 days post-launch | npm downloads of `@obake-ui/*` packages and count of consuming repositories (instrumented in Epic 9). For internal pilot apps: % of new UI built with SUIT-compliant Obake components (target 100% of new features). |

> Note: v1.0 establishes baselines for adoption; hard adoption targets apply only to pilot applications where usage is mandated.

## 13. Risks & Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| CSS → Figma fidelity gap (Auto Layout cannot express all Flexbox/Grid behavior) | Generated Figma components look "off," designers lose trust | Constrain v1 components to layout patterns Auto Layout can express; the plugin logs any untranslatable property rather than silently approximating; document known unsupported properties; fidelity test suite per component |
| Figma Plugin API limits / breaking changes | Sync pipeline breaks silently | Version-pin plugin API usage; post-sync drift verification doubles as a sync health check; atomic publish means failure leaves the library consistent; alert on failed sync runs |
| AI accuracy below target | Core value prop ("zero-shot compliant generation") unproven | Benchmark suite from Phase 2 onward, itemized by failed rule; iterate skills content before publicizing the claim; lint as a hard backstop |
| Agent-delivered work stalls or degrades in quality | Delivery velocity depends on the agent workflow (Epic 0) | The gates make agent output verifiable regardless of author; Speckit specs keep tasks scoped and acceptance-testable; human leads review every merge; any epic can fall back to human implementation without process change (same gates, same tracker) |
| Bi-directional sync conflicts (Phase 4) | Designer edits and code edits collide | Explicitly scoped as an experimental sandbox with PR review as the merge gate and no direct-to-main path — code remains the source of truth |
| Component refactor debt (legacy components still on deprecated `$cu-*`/BEM naming) | Inconsistent library undermines the "predictable for AI" promise | Refactor tracked per-component (Epic 3, [Technical Design §10](03-TDD.md)); `obake lint` gates new work; v1.0 release criteria require 100% SUIT compliance |
| Theme config misuse (consumers treating it as a general Sass API) | Re-couples consumers to compile-time variables, undermining the runtime-theming invariant | Config surface is a closed, validated key set (`theme/valid-keys` fails unknown keys); docs present the config as theme generation, not a styling API; components never reference Sass variables |
| Generated docs are complete but unhelpful (accurate reference, no guidance) | Coverage metric reads 100% while developers still can't onboard | Descriptions enforced at the artifact level (`tokens/metadata-required` fails empty metadata); thin authored layer (§11.3) owns narrative guides; Kitchen Sink provides the holistic view; docs usability reviewed each phase gate |

## 14. Assumptions & Dependencies

- **Figma:** Plugin API and REST API remain available at current capability levels; a Figma org/team license for shared libraries.
- **Tooling:** Dart Sass (with `pkg:` importer) is the only build dependency; Node.js LTS for the CLI; `@material/material-color-utilities` for HCT palette generation.
- **AI delivery tooling:** Claude Code, Google Antigravity, and GitHub Copilot/Speckit remain available with repository-level context support (`CLAUDE.md`, workspace configs, spec files); agent work is executed under the repo's gate pipeline regardless of tool.
- **Browser baseline:** Evergreen browsers (last two major versions of Chrome, Edge, Firefox, Safari). The system requires native CSS custom properties, `color-mix()`, and Custom Elements — all Baseline-stable — and ships no polyfills.
- **Reference spec:** Material 3 is a design reference only — never a code dependency.
- **AI landscape:** Target AI assistants (Claude Code, Copilot, Gemini) continue to support project-level context/skill files.

## 15. Release Criteria (v1.0)

1. Every component in the v1 set (§7.2) meets the full, non-negotiable Definition of Done (§7.3), including the accessibility baseline (§7.5).
2. All shipped code passes the full `obake lint` rule set (100% SUIT CSS + three-tier token compliance; zero deprecated `$cu-*`/`$su-*`/`$tu-*` usage; manifest fresh; Web Component class parity; theme config keys valid).
3. `tokens.json` covers 100% of runtime tokens with populated `description`, `ai_context`, and `points_at` metadata, emitted atomically with the CSS.
4. The theme config round trip works end-to-end: a custom theme produced by editing only `_theme.config.scss` propagates consistently to compiled CSS, `tokens.json`, the docs theming reference, and the Kitchen Sink preview — with components untouched.
5. The Kitchen Sink prototype generates on every build, rendering 100% of tokens, utilities, and manifest entries on one page with a working light/dark toggle.
6. AI generation benchmark ≥ 95% first-pass lint rate on the fixed prompt suite.
7. Figma plugin generates the full v1 component library from code (components, variants, Ref/Sys/Comp variable collections with Light/Dark modes), and merge-triggered CI delta sync completes in < 2 minutes with atomic publish.
8. Drift < 5% variance on every surface pair, reported to `drift-report.json` and published on the drift dashboard and in the Figma Docs Plugin.
9. Automated documentation covers all aspects of the system (tokens, components, utilities, theming incl. the config reference, CLI, AI Skills) with live examples, generated from `manifest.json` / `tokens.json` per §11, with 100% coverage enforcement passing in CI and `llms.txt` published.
10. All `@obake-ui/*` packages published to npm with semver versioning, with the change model (§7.4) encoded in release tooling.

## 16. Roadmap (Summary)

Delivery runs in **four phases**, executed through the AI-agent-first model (Epic 0): Speckit decomposes epic acceptance criteria into task specs, Claude Code and Antigravity implement, the gate pipeline verifies, and human leads review. Phases, timelines, objectives, and exit criteria are authoritative in the [Roadmap](05-ROADMAP.md); granular epics, tasks, owners, and acceptance criteria live in the [Project Management Tracker](04-BACKLOG.md). Together they are the single source of truth for delivery tracking (as the [Technical Design](03-TDD.md) is for architecture). Open questions affecting any phase live exclusively in the tracker's [Open Questions & Blockers register](04-BACKLOG.md#open-questions--blockers).

| Phase | Timeline | Objective | Headline exit criteria |
|---|---|---|---|
| **1 — Architecture, Tokens & Compliance** (Epics 0–4) | Months 1–2 · in progress | Make the codebase the machine-readable single source of truth and stand up the delivery machine: agent workflow operational, `tokens.json` with enforced metadata, theme config layer, `obake lint` live in CI, all v1 components refactored to SUIT + `--comp-*`, Kitchen Sink v1 and token/utility docs generating from artifacts | First fully agent-authored PR merged through all gates; 100% token metadata coverage; theme config round trip working; Kitchen Sink generating; lint passing clean and blocking merges |
| **2 — Components, AI Skills & Automated Docs** (Epics 5–9) | Months 3–4 | Ship the consumable system: Web Component wrappers with class parity, CI accessibility baseline, AI Skills + generation benchmark, docs coverage gate + `llms.txt`, npm publication | Every v1 component at DoD (except Figma parity); benchmark ≥ 95%; docs coverage 100% enforced incl. Kitchen Sink completeness; packages on npm |
| **3 — Code-to-Figma Pipeline & Drift Reporting** (Epics 10–13) | Months 5–6 | Close the loop to design: Figma plugin (parse → translate → generate → validate), merge-triggered delta sync, Figma Docs Plugin, drift measurement across all three surface pairs | Full library generated drift-clean (completes DoD item 7); merge → Figma < 2 min; drift < 5% per pair, dashboard + badges live |
| **4 — Bi-Directional Sandbox** (Epic 14) | Months 7+ · exploratory | Explore design-to-code: Figma sandbox edits arriving as reviewable, lint-passing PRs with code remaining the source of truth | End-to-end demo + documented go/no-go recommendation (not a v1.0 commitment) |

**Critical path:** the agent delivery environment (Epic 0) is established first — every subsequent epic executes through it. The AI-readable token dictionary, theme config, and SUIT refactors (Phase 1) gate the AI Skills and generation benchmark (Phase 2); the Figma plugins (Phase 3) consume the `manifest.json`, `tokens.json`, and compiled CSS produced in Phases 1–2. Documentation and the Kitchen Sink generate from these same flat files and ship incrementally alongside each phase — never as a trailing phase of their own.

---

## Changelog

- **2026-07-25** — Migrated from `product-requirements.md` to the Zero Two One canonical name `01-PRD.md`; cross-doc links updated to canonical filenames. Content unchanged. §8 (System Architecture) and §11 (Automated Documentation) were reviewed for relocation to the TDD and deliberately **kept here** — both are already scoped as product-level summaries that defer to the authoritative TDD sections (§8 → TDD §2, §11 → TDD §8.2), and moving them would strip the product framing without adding technical detail.
- **2026-07-02** — Refined to v0.5: aligned with Technical Design v2.1; open questions consolidated into the tracker register; Definition of Done and accessibility baseline established as testable product requirements.
