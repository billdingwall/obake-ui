# Obake UI — Project Backlog

*(Also referred to throughout the docs suite as the Project Management Tracker.)*

**Status:** Active (as of 2026-07-02)
**Related Docs:** [Roadmap](05-ROADMAP.md) · [Product Requirements](01-PRD.md) · [Technical Design](03-TDD.md)

Granular epic/task tracker for the phases defined in the [Roadmap](05-ROADMAP.md). Every deliverable in PRD §7.1 maps to an epic below. This document is also the **single home of all open questions** across the documentation suite (see [Open Questions & Blockers](#open-questions--blockers)) — the PRD and Technical Design reference this register by ID (OQ-*n*) and carry no open-questions lists of their own.

## Current Phase: MVP Build

Recorded as `phase: mvp` in `.zero-two-one.json`; verify with `npx 021 status`.

Backlog ordering is **roadmap-driven** through the MVP (epics are sequenced by the phase they belong to, and the critical path in [`05-ROADMAP.md`](05-ROADMAP.md) governs). From the Growth phase onward, **user value** — drawn from feedback collected in refinement rounds — becomes the primary prioritization signal, and items are pulled from the v2 backlog into releases at that point.

**Structure note:** the framework's backlog template expects a flat `MVP Backlog` task table. Obake UI's backlog is instead organized as **epics grouped by roadmap phase** (below), because acceptance criteria here are the contract that Speckit decomposes into task specs — flattening them into one table would sever each task from the Definition of Done it is tested against. The phase sections below *are* the MVP backlog; `Epic N` is the unit of ownership and `mvp-1..3` the release grouping.

## Delivery Model: AI-Agent-First

Implementation across all epics is executed by AI coding agents (PRD §9, TDD §6.4). The human leads are **accountable owners** — they scope specs, review, and merge — not the primary implementers.

**Agents of record**

| Agent | Delivery role | Default assignment |
|---|---|---|
| **Claude Code** | Primary implementation agent: code, artifact regeneration, pre-flight `obake lint`/`obake build`, PR authoring (repo instructions: `CLAUDE.md`) | All implementation tasks unless noted |
| **Google Antigravity** | Agent-first IDE for browser-verified work: docs site rendering, Kitchen Sink visual checks (light/dark + theme configs), Figma plugin UI walkthroughs | Docs/site rendering tasks; Phase 3 plugin UI verification |
| **GitHub Copilot / Speckit** | Spec-driven decomposition: Speckit converts each task's acceptance criteria into an executable spec referencing exact PRD/TDD sections; Copilot assists in-editor and annotates PRs | Every task enters implementation as a Speckit spec |

**Workflow per task:** tracker task → Speckit spec → Claude Code / Antigravity implementation → agent pre-flight (`obake lint` + `obake build`) → PR → gate pipeline (TDD §5.3) → human lead review → merge. Agents hold no merge rights and no gate bypasses; any task can fall back to human implementation with zero process change.

**Accountable owner domains (human leads)**

| Owner | Abbrev. | Domain |
|---|---|---|
| Principal Design Systems Engineer | **Code** | Packages, tokens, theme config, components, CLI, AI Skills |
| Principal Design Systems Designer | **Figma** | Figma plugins, library, sync, design QA |
| Technical Docs Writer | **Docs** | Docs pipeline, generated references, Kitchen Sink, authored guides, dashboards |

## Success Metric → Acceptance Criteria Map

Every PRD §12.2 metric is verified by a specific epic's acceptance criteria — no metric floats free of the tracker:

| PRD Metric | Target | Verified by |
|---|---|---|
| Drift (inter-surface) | < 5% variance per pair | Epic 12 AC (`drift-report.json`, weekly + post-sync, alert ≥ 5%) |
| Drift (intra-surface) | Zero at build time | Epics 2, 8 AC (lint + `docs/coverage` merge-blocking) |
| AI Generation Accuracy | ≥ 95% first-pass lint rate | Epic 7 AC (benchmark suite, itemized by failed rule) |
| Time to Sync | < 2 minutes merge → atomic publish | Epic 11 AC |
| SUIT / Token Compliance | 100% at merge | Epics 2–3 AC (full rule set incl. `theme/valid-keys`) |
| Documentation Coverage | 100% incl. Kitchen Sink completeness | Epics 4, 8 AC (`docs/coverage` gate) |
| Adoption | Baseline in 90 days | Epic 9 AC (instrumentation) |

## Component Definition of Done (PRD §7.3) — referenced by acceptance criteria below as **DoD**

1. SUIT CSS classes consuming only `--comp-*` → `--sys-*` (no deprecated bridge) — gated by `obake lint`
2. Static HTML pattern registered in `manifest.json` — gated by `obake manifest`
3. Web Component wrapper (interactive components), Light DOM, identical classes — gated by `wc/class-parity`
4. Accessibility baseline (PRD §7.5): keyboard operable, visible focus, ARIA per WAI-ARIA pattern, WCAG 2.1 AA contrast — gated by CI a11y checks
5. Renders correctly in light and dark themes — verified on the Kitchen Sink prototype (light/dark toggle), where every manifest entry appears mechanically
6. Generated docs page with live example — gated by `docs/coverage`
7. Figma parity: master component + variants generated, drift-clean (Phase 3 onward) — gated by drift check

---

## Open Questions & Blockers

The exclusive register of open questions for the entire documentation suite, categorized by the [roadmap](05-ROADMAP.md) phase they block or affect. "Blocks" = the phase cannot exit without a recorded decision; "Affects" = the decision shapes work in that phase but has a workable default.

### Phase 2 — Components, AI Skills & Automated Docs

| ID | Question | Blocks / Affects | Decision lands in |
|---|---|---|---|
| **OQ-1** | Distribution of AI Skills: purely npm-packaged context files, or also a hosted MCP server / registry entries for one-click install into assistants? | Affects Phase 2 (npm-only is the workable default) | Epic 7 |
| **OQ-3** | Versioning contract: how do breaking token renames propagate to Figma libraries and downstream consumers — codemods, deprecation aliases, or major-version gates? | Affects Phase 2 (release tooling), blocks first breaking release | Epic 9 |
| **OQ-4** | Accessibility beyond the baseline: is the CI check automated-only (axe-core class tooling catches ~40% of issues), or does each component also get a manual audit (screen reader passes, high-contrast mode) before v1.0? WCAG 2.1 AA per component is the non-negotiable floor either way (PRD §7.5). | **Blocks v1.0 release** (must be decided within Phase 2) | Epic 6 |

### Phase 3 — Code-to-Figma Pipeline & Drift Reporting

| ID | Question | Blocks / Affects | Decision lands in |
|---|---|---|---|
| **OQ-2** | Figma sync granularity: delta sync (changed entities only) is the designed default with full regeneration as manual recovery — but do delta-detection edge cases (e.g., a token rename touching every component) hold the < 2-minute target at library scale? | **Blocks Phase 3 exit** (sync AC depends on it) | Epic 11 |
| **OQ-7** | One Figma plugin or two: do the sync plugin and the docs plugin ship separately (read-only docs installable without sync permissions) or as one plugin with two modes (less to install and maintain)? | Affects Phase 3 (separate is the workable default) | Epic 13 |

### v2 / Backlog (no v1.0 phase blocked)

| ID | Question | Blocks / Affects | Decision lands in |
|---|---|---|---|
| **OQ-5** | Namespace prefix: trigger condition for revisiting the unprefixed SUIT class decision — first reported collision in a consuming app? | Affects v2 planning only | Backlog |
| **OQ-6** | Versioned documentation: single-version (latest) at v1.0, or per-major-version docs from launch? Multi-version becomes necessary the moment a breaking release ships. | Affects v2 planning; triggered by first breaking release | Backlog |
| **OQ-8** | Personal dashboard data source: `obake` CLI scan in consuming repos' CI (opt-in, flat-file), npm stats (coarse), or runtime telemetry (privacy/trust cost)? And what identity layer personalizes a static site without violating the no-database non-goal? | Affects v2 planning only (PRD §11.5) | Backlog |

---

## Phase 1: Architecture, Tokens & Compliance

### Epic 0: AI Agent Delivery Environment
**Owner:** Code (all leads consume) · **Deliverable:** operational agent workflow (PRD §7.1) · **Gates every other epic**

- [x] `CLAUDE.md` repository agent instructions (conventions, build commands, refactor rules, what-not-to-do)
- [ ] Speckit spec pipeline: template that converts an epic's acceptance criteria into an executable task spec referencing exact PRD/TDD sections
  - **AC:** a spec generated for any task below is self-contained — an agent with the spec + repo context can implement without reading this tracker
- [ ] Agent environment configuration: Claude Code project setup, Antigravity workspace (managed-browser verification against the local docs/Kitchen Sink build), Copilot/Speckit repo config
- [ ] Agent pre-flight convention: agents run `obake lint` + `obake build` locally and iterate on rule-named violations before opening a PR (TDD §5.2 output format is the feedback loop)
- [ ] First fully agent-authored PR merged to main
  - **AC:** implementation, artifact regeneration, and pre-flight by agent; human input is review/merge only; all gates pass without human correction

### Epic 1: Token Architecture, Theme Config & Build Pipeline
**Owner:** Code · **Deliverable:** `@obake-ui/variables` (PRD §7.1)

- [x] Monorepo structure (`variables`, `utilities`, `components` workspaces)
- [x] Three-tier CSS token system (`--ref-*` → `--sys-*` → `--comp-*`)
- [x] Light/dark theming via `[data-theme="dark"]`
- [x] HCT color generation via `@material/material-color-utilities`
- [x] Dart Sass build with `pkg:` importer, dependency-ordered orchestration
- [x] Scaffold `@obake-ui/cli` and `@obake-ui/ai-skills` packages
- [ ] Extend `generate-tokens.mjs` to emit `tokens.json` alongside the SCSS partial (single run, dual output — TDD §3.2)
  - **AC:** every runtime token appears in `tokens.json` with `value`, `type`, `tier`, `css_property`, `points_at`, `dark_value` (where themed), `description`, and `ai_context`; generation fails on missing metadata
- [ ] Add `points_at` tier-chain resolution so consumers can walk `--comp-*` → `--sys-*` → `--ref-*` from data alone
  - **AC:** TDD §3.3 schema round-trips: an agent can resolve any `--comp-*` token to its raw value without parsing SCSS
- [ ] **Theme config layer** `_theme.config.scss` (TDD §3.6): flat `!default` variables in three groups — seeds (color/typeface/scale), `$theme-sys-overrides(-dark)`, `$theme-comp-overrides`
  - **AC:** consumable both via `@use … with (…)` and `obake build --theme <file>`; the config is flat/declarative and statically parseable
- [ ] Wire the theme config into `generate-tokens.mjs`: seeds feed HCT regeneration of `--ref-*`; override maps emit as a redeclaration block after base `:root`/`[data-theme="dark"]`; themed values land in `tokens.json` in the same run
  - **AC:** theme config round trip — changing one seed regenerates a consistent theme across compiled CSS and `tokens.json` with zero component changes; no secondary "apply theme" step exists
- [ ] Migrate remaining deprecated `--sys-*` property names (TDD §3.5 rename table)

### Epic 2: `obake lint` Enforcement
**Owner:** Code · **Deliverable:** `@obake-ui/cli` (PRD §7.1)

- [ ] Implement SUIT naming rules: `suit/block-name`, `suit/descendant`, `suit/modifier`, `suit/state`, `suit/no-utilities-in-components` (TDD §5.2)
- [ ] Implement token rules: `tokens/comp-points-sys`, `tokens/no-raw-values`, `tokens/no-deprecated-bridge`, `tokens/no-scale-color`, `tokens/metadata-required`
- [ ] Implement theme rule: `theme/valid-keys` — override keys must name existing `--sys-*`/`--comp-*` tokens; seed variables from the closed set (TDD §3.6)
  - **AC:** a config containing a typo'd key fails the build with a rule-named error; it cannot silently no-op
- [ ] Implement structural rules: `scss/no-import`, `manifest/fresh`, `wc/class-parity`
- [ ] Rule engine mechanics per TDD §5.2: `postcss-scss` AST over source partials; one-line `rule  file:line:col  message` output (agent-parseable); exit codes 0/1/2
- [ ] Wire `obake lint` into CI as a merge-blocking gate (TDD §5.3)
  - **AC:** a PR introducing `$cu-*` usage, a BEM class, or a raw hex in a themeable property fails CI with a rule-named error
- [ ] `obake build` orchestrates full pipeline (Sass compile + token + manifest generation, `--theme` support) in dependency order

### Epic 3: SUIT CSS Component Refactor
**Owner:** Code · **Deliverable:** `@obake-ui/components` (PRD §7.1)

Refactor to the canonical `_Button.scss` pattern. **AC per component:** DoD items 1–2 + 5 (SUIT classes lint-clean, `--comp-*` tokens only, manifest-registered, light/dark verified on the Kitchen Sink). DoD items 3–4, 6 land in Phase 2; item 7 in Phase 3.

- [x] Button (reference implementation)
- [ ] Divider — rename `.divider` → `.Divider`
- [ ] Slider — decouple naming from Splide.js (`.splide__*` → `.Slider-*`)
- [ ] Checkbox — replace `.checkbox__input` BEM + `$cu-*`
- [ ] Dialog — replace `.modal` naming + `$cu-*`
- [ ] Progress — merge `.progress-bar` / `.radial-progress` under `.Progress` + modifiers
- [ ] Switch — replace `.toggle` naming + `$cu-*`
- [ ] Tabs — replace `.tabs__header-item` BEM + `$cu-*`
- [ ] Tooltip — fix `.tooltip--text` (descendant misnamed as modifier) + `$cu-*`
- [ ] Avatar — replace `.avatar--sm` sizing + `$su-*`
- [ ] Select, List, Icon, TextField — complete partial migrations
- [ ] Chips, Elevation, FAB, Focus Ring, IconButton, Menu, Radio, Ripple — build from scaffold to canonical pattern

### Epic 4: Foundation Documentation & Kitchen Sink
**Owner:** Docs · **Agents:** Antigravity (rendering verification) + Claude Code · **Deliverable:** Documentation site + Kitchen Sink prototype (PRD §7.1)

- [x] VitePress scaffolding (`site/`) with manifest-driven page generation
- [ ] Generate token reference pages from `tokens.json` — all three tiers, values, light/dark previews, `ai_context`, deprecation notices (PRD §11.3)
  - **AC:** adding a token to the generator produces its reference entry with no hand-authoring; blocked until Epic 1 `tokens.json` lands
- [ ] Generate utility class reference from `@obake-ui/utilities` SCSS (every `u-*` class, rendered example, emitted CSS)
- [ ] **Kitchen Sink prototype v1** (`obake prototype` / `generate-prototype.mjs` — TDD §8.4): single self-contained `kitchen-sink.html` composing token panels (three tiers, resolved light/dark values), utility examples, and every manifest pattern grouped by category; inlined stylesheets in canonical load order; light/dark toggle
  - **AC:** every entry in `tokens.json`, the utilities' emitted classes, and `manifest.json` renders on the page (structural — generated from the same artifacts); page opens from disk with zero external requests; DoD item 5 is verifiable on it
- [ ] Kitchen Sink `--theme` preview: `obake prototype --theme <file>` renders the page against a theme config
  - **AC:** a custom theme is visually reviewable across the entire system on one page before shipping
- [ ] Authored thin layer: getting started, package overview, build order, contribution conventions (PRD §7.4)
- [ ] Theming guide generated from `tokens.json` + variables package: tier architecture, `[data-theme]` mechanics, **theme config key reference** (every config key, its tier effect, example custom theme), runtime override guidance (PRD §8.5)

---

## Phase 2: Components, AI Skills & Automated Docs

### Epic 5: Web Component Wrappers
**Owner:** Code · **Deliverable:** `@obake-ui/components` (PRD §7.1)

- [ ] Vanilla Custom Element wrappers for all interactive v1 components (Light DOM, no Shadow DOM, no Lit — TDD §2.5)
  - **AC:** DoD item 3 — wrapper renders the identical SUIT classes as the manifest-registered static pattern; `wc/class-parity` passes; attributes map to modifiers/states (`variant="filled"` → `.Button--filled`, `disabled` → `.is-disabled`)
- [ ] Extend `generate-manifest.mjs` to parse WC attributes/events into manifest entries (TDD §4.2 schema)

### Epic 6: Accessibility Baseline
**Owner:** Code (implementation) + Docs (guidance pages)

- [ ] CI accessibility checks per component: keyboard operability, visible focus (Focus Ring primitive), ARIA per applicable WAI-ARIA APG pattern, AA contrast via token `contrast_requirement` (PRD §7.5)
  - **AC:** DoD item 4 — a component failing keyboard traversal or AA contrast fails CI; contrast checks read `ai_context.contrast_requirement` mechanically
- [ ] Resolve **OQ-4** (register above): automated-only vs automated + manual audit before v1.0 — decision recorded here; **blocks v1.0**

### Epic 7: AI Skills & Generation Benchmark
**Owner:** Code · **Deliverable:** `@obake-ui/ai-skills` (PRD §7.1) · **Blocked by:** Epics 1–3 (needs `tokens.json` + lint + refactored components)

- [ ] Component Generation skill (SUIT-compliant HTML/SCSS from `tokens.json` + `manifest.json`; section/template composition vocabulary — PRD §8.2)
- [ ] Token Lookup skill (design intent → token via `ai_context`)
- [ ] Design QA skill (validate markup against dictionary + lint rule set)
- [ ] Benchmark prompt suite: fixed prompts, scored per release on first-pass `obake lint` rate (TDD §6.2)
  - **AC:** ≥ 95% first-pass rate; below-target results itemized by failed rule to drive skill iteration
- [ ] Per-assistant loading docs (Claude Code, Copilot, Gemini)
- [ ] Resolve **OQ-1** (register above): npm-only vs hosted MCP/registry distribution — decision recorded here

### Epic 8: Component Docs & Coverage Enforcement
**Owner:** Docs · **Agents:** Antigravity (rendering verification) + Claude Code · **Deliverable:** Documentation site (PRD §7.1)

- [ ] Per-component pages from `manifest.json` + SCSS: live example, static pattern, SUIT class API, consumed `--comp-*` tokens (via `points_at`), WC attributes/events, refactor status (PRD §11.3); sidebar derived from the manifest at config time (TDD §8.2)
  - **AC:** DoD item 6 for every v1 component
- [ ] CLI command reference generated from command definitions (flags, exit codes, CI recipes — incl. `build --theme`, `prototype`)
- [ ] AI Skills usage pages generated from the skills package
- [ ] `docs/coverage` gate: build fails on any manifest entry, token, utility, or CLI command without a page, **or a Kitchen Sink not regenerated from current artifact hashes** (TDD §8.2)
  - **AC:** merging a component without docs metadata — or with a stale Kitchen Sink — is impossible; the docs build blocks it
- [ ] **Kitchen Sink completeness**: full modifier × state matrix per component as wrappers/manifest entries land
  - **AC:** 100% of manifest entries rendered on the Kitchen Sink (feeds the PRD §12.2 Documentation Coverage metric)
- [ ] Generated `llms.txt` index pointing agents at all machine-readable artifacts
- [ ] Docs + Kitchen Sink deploy on merge to main (same trigger as future Figma sync)

### Epic 9: Release Engineering
**Owner:** Code

- [ ] Publish all `@obake-ui/*` packages to npm with semver
  - **AC:** PRD §7.4 change model encoded in release tooling — token renames/removals require a major + deprecation aliases; class/token/attribute **and theme config key** changes are flagged as breaking
- [ ] Adoption baseline instrumentation: npm download tracking, consuming-repo count (PRD §12.2)
- [ ] Resolve **OQ-3** (register above): breaking-change propagation mechanism — decision recorded here

---

## Phase 3: Code-to-Figma Pipeline & Drift Reporting

### Epic 10: Obake Figma Plugin (Sync)
**Owner:** Figma · **Agents:** Claude Code (plugin code) + Antigravity (UI walkthroughs) · **Deliverable:** Obake Figma Plugin (PRD §7.1) · **Blocked by:** Epics 1–5 (consumes `tokens.json`, `manifest.json`, compiled CSS)

- [ ] Parse stage: artifact ingestion + validation (TDD §7.1)
- [ ] Translate stage: SUIT → Figma mapping (block → Main Component, modifiers → Variants, `is-state` → `state` property, descendants → Auto Layout layers — TDD §7.2)
- [ ] Generate stage: variable collections **Ref** (single mode) / **Sys** (Light + Dark modes, plus theme-config custom-theme modes) / **Comp** (aliases), driven by `points_at`; Text Styles from typescale tokens
  - **AC:** switching a frame's mode Light↔Dark (or to a custom theme mode) re-themes every instance with zero component edits (TDD §7.3); no component binds a Ref variable directly
- [ ] Validate stage: binding check — fail on detached styles or unbound fills
- [ ] Fidelity constraints: v1 layout patterns limited to Auto-Layout-expressible; untranslatable properties logged, never silently approximated (PRD §13 risk)

### Epic 11: CI Sync Workflow
**Owner:** Figma + Code (CI integration)

- [ ] Merge-triggered sync: artifact delta vs last-synced hash; skip when unchanged (TDD §7.4)
- [ ] Delta upsert ordering: variables before components; staged atomic library publish
  - **AC:** PR merge → library update < 2 minutes; a failed sync leaves the library on the previous consistent version and alerts
- [ ] `obake figma-sync` CLI command (CI entry point)
- [ ] Post-sync drift verification wired into the sync job
- [ ] Resolve **OQ-2** (register above): delta-detection edge cases vs the < 2-minute target at scale — decision recorded here; **blocks Phase 3 exit**

### Epic 12: Drift Measurement & Reporting
**Owner:** Code (checks) + Docs (surfacing)

- [ ] Code ↔ Figma check: REST API pull of variables/components vs `tokens.json`/`manifest.json` (values per mode, variants, bindings)
- [ ] Code ↔ Docs check: docs-deploy artifact hashes vs current published packages
- [ ] Figma ↔ Docs check: derived pair (library version vs documented version)
- [ ] `drift-report.json` writer per TDD §9.3 schema (per-pair variance + per-entity states), committed by CI weekly + post-sync
  - **AC:** < 5% variance per pair; any pair ≥ 5% alerts; an AI agent can answer "is Dialog in sync?" from the committed file
- [ ] Drift dashboard page on docs site (pair variances vs target, per-entity table, last-sync timestamps — PRD §11.3)
- [ ] Per-component drift badges on component docs pages

### Epic 13: Obake Figma Docs Plugin
**Owner:** Figma (plugin) + Docs (content pipeline) · **Deliverable:** Obake Figma Docs Plugin (PRD §7.1)

- [ ] Read-only renderer over the documentation corpus (TDD §8.3) — no edit paths, no second source of truth
- [ ] Component selection view: variants, states, usage guidance, WC API from `manifest.json` + generated docs
- [ ] Foundations view: styles/variables browser with token tiers, light/dark values, `ai_context` descriptions from `tokens.json`
- [ ] Drift badge on selected component + library-level status from `drift-report.json`
- [ ] Resolve **OQ-7** (register above): one plugin with two modes vs two plugins — decision recorded here
- [ ] Figma plugins documentation: install, sync workflow, SUIT→Figma mapping reference, docs-plugin browsing, troubleshooting (Docs)

**Phase 3 completes DoD item 7 for all v1 components — Figma parity, drift-clean.**

---

## Phase 4: Bi-Directional Sandbox (Exploratory)

### Epic 14: Design-to-Code Exploration
**Owner:** Figma (sandbox UX) + Code (PR generation)

- [ ] Figma sandbox → auto-generated PR workflow (sandbox edits diffed against manifest structure, emitted as SCSS/pattern changes)
  - **AC:** generated PRs pass `obake lint` before human review; code remains source of truth — no direct-to-main path
- [ ] Conflict detection + resolution policy (code wins; PR review is the merge gate)
- [ ] Designer review/approval flow
- [ ] Go/no-go recommendation for productizing bi-directional sync

---

## Backlog: v2 Candidates (not committed)

*The framework's "v2 / Growth Backlog". Not MVP scope — pulled into releases at the team's discretion once the Growth phase begins, ordered by user value rather than by roadmap position.*

- [ ] Personal docs-site dashboard: per-consumer drift + library usage (PRD §11.5; data source: OQ-8)
- [ ] `obake` CLI usage scan for consuming repos (flat-file usage reports)
- [ ] Namespace prefix strategy (trigger: first reported class collision — OQ-5)
- [ ] Versioned documentation (trigger: first breaking release — OQ-6)
- [ ] Bi-directional Figma sandbox (Phase 4, Epic 14) — promoted here from the roadmap once v1.0 ships

---

## Refinement Cycles

*One line per round, linking to `requirements/_refinement/r{n}-review.md`.*

- **r1** ([r1-review.md](_refinement/r1-review.md)) — Draft, in progress. Scope not yet recorded.

## Changelog

- **2026-07-25** — Migrated from `project-management.md` to the Zero Two One canonical name `04-BACKLOG.md`. Added Current Phase, Refinement Cycles, and this Changelog; annotated the v2 section as the Growth backlog. Epic content unchanged.
- **2026-07-02** — Tracker restructured around the AI-agent-first delivery model; Open Questions & Blockers established as the suite-wide register.
