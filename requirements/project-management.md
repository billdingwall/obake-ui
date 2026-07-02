# Obake UI — Project Management Tracker

**Status:** Active (as of 2026-07-01)
**Related Docs:** [Roadmap](roadmap.md) · [Product Requirements](product-requirements.md) · [Technical Design](technical-design.md)

Granular epic/task tracker for the phases defined in the [Roadmap](roadmap.md). Every deliverable in PRD §7.1 maps to an epic below.

**Owner domains**
| Owner | Abbrev. | Domain |
|---|---|---|
| Principal Design Systems Engineer | **Code** | Packages, tokens, components, CLI, AI Skills |
| Principal Design Systems Designer | **Figma** | Figma plugins, library, sync, design QA |
| Technical Docs Writer | **Docs** | Docs pipeline, generated references, authored guides, dashboards |

**Component Definition of Done (PRD §7.3)** — referenced by acceptance criteria below as **DoD**:
1. SUIT CSS classes consuming only `--comp-*` → `--sys-*` (no deprecated bridge) — gated by `obake lint`
2. Static HTML pattern registered in `manifest.json` — gated by `obake manifest`
3. Web Component wrapper (interactive components), Light DOM, identical classes — gated by `wc/class-parity`
4. Accessibility baseline (PRD §7.5): keyboard operable, visible focus, ARIA per WAI-ARIA pattern, WCAG 2.1 AA contrast — gated by CI a11y checks
5. Renders correctly in light and dark themes
6. Generated docs page with live example — gated by `docs/coverage`
7. Figma parity: master component + variants generated, drift-clean (Phase 3 onward) — gated by drift check

---

## Phase 1: Architecture, Tokens & Compliance

### Epic 1: Token Architecture & Build Pipeline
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
- [ ] Migrate remaining deprecated `--sys-*` property names (TDD §3.5 rename table)

### Epic 2: `obake lint` Enforcement
**Owner:** Code · **Deliverable:** `@obake-ui/cli` (PRD §7.1)

- [ ] Implement SUIT naming rules: `suit/block-name`, `suit/descendant`, `suit/modifier`, `suit/state`, `suit/no-utilities-in-components` (TDD §5.2)
- [ ] Implement token rules: `tokens/comp-points-sys`, `tokens/no-raw-values`, `tokens/no-deprecated-bridge`, `tokens/no-scale-color`, `tokens/metadata-required`
- [ ] Implement structural rules: `scss/no-import`, `manifest/fresh`, `wc/class-parity`
- [ ] Wire `obake lint` into CI as a merge-blocking gate (TDD §5.3)
  - **AC:** a PR introducing `$cu-*` usage, a BEM class, or a raw hex in a themeable property fails CI with a rule-named error
- [ ] `obake build` orchestrates full pipeline (Sass compile + token + manifest generation) in dependency order

### Epic 3: SUIT CSS Component Refactor
**Owner:** Code · **Deliverable:** `@obake-ui/components` (PRD §7.1)

Refactor to the canonical `_Button.scss` pattern. **AC per component:** DoD items 1–2 + 5 (SUIT classes lint-clean, `--comp-*` tokens only, manifest-registered, light/dark verified). DoD items 3–4, 6 land in Phase 2; item 7 in Phase 3.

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

### Epic 4: Foundation Documentation
**Owner:** Docs · **Deliverable:** Documentation site (PRD §7.1)

- [x] VitePress scaffolding (`site/`) with manifest-driven page generation
- [ ] Generate token reference pages from `tokens.json` — all three tiers, values, light/dark previews, `ai_context`, deprecation notices (PRD §11.3)
  - **AC:** adding a token to the generator produces its reference entry with no hand-authoring; blocked until Epic 1 `tokens.json` lands
- [ ] Generate utility class reference from `@obake-ui/utilities` SCSS (every `u-*` class, rendered example, emitted CSS)
- [ ] Authored thin layer: getting started, package overview, build order, contribution conventions (PRD §7.4)
- [ ] Theming guide generated from `tokens.json` + variables package (tier architecture, `[data-theme]` mechanics, custom themes — PRD §8.5)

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
- [ ] Resolve PRD Open Question §17.4: automated-only vs automated + manual audit before v1.0 (decision recorded here)

### Epic 7: AI Skills & Generation Benchmark
**Owner:** Code · **Deliverable:** `@obake-ui/ai-skills` (PRD §7.1) · **Blocked by:** Epics 1–3 (needs `tokens.json` + lint + refactored components)

- [ ] Component Generation skill (SUIT-compliant HTML/SCSS from `tokens.json` + `manifest.json`; section/template composition vocabulary — PRD §8.2)
- [ ] Token Lookup skill (design intent → token via `ai_context`)
- [ ] Design QA skill (validate markup against dictionary + lint rule set)
- [ ] Benchmark prompt suite: fixed prompts, scored per release on first-pass `obake lint` rate (TDD §6.2)
  - **AC:** ≥ 95% first-pass rate; below-target results itemized by failed rule to drive skill iteration
- [ ] Per-assistant loading docs (Claude Code, Copilot, Gemini)

### Epic 8: Component Docs & Coverage Enforcement
**Owner:** Docs · **Deliverable:** Documentation site (PRD §7.1)

- [ ] Per-component pages from `manifest.json` + SCSS: live example, static pattern, SUIT class API, consumed `--comp-*` tokens (via `points_at`), WC attributes/events, refactor status (PRD §11.3)
  - **AC:** DoD item 6 for every v1 component
- [ ] CLI command reference generated from command definitions (flags, exit codes, CI recipes)
- [ ] AI Skills usage pages generated from the skills package
- [ ] `docs/coverage` gate: build fails on any manifest entry, token, utility, or CLI command without a page (TDD §8.2)
  - **AC:** merging a component without docs metadata is impossible — the docs build blocks it
- [ ] Generated `llms.txt` index pointing agents at all machine-readable artifacts
- [ ] Docs deploy on merge to main (same trigger as future Figma sync)

### Epic 9: Release Engineering
**Owner:** Code

- [ ] Publish all `@obake-ui/*` packages to npm with semver
  - **AC:** PRD §7.4 change model encoded in release tooling — token renames/removals require a major + deprecation aliases; class/token/attribute changes are flagged as breaking
- [ ] Adoption baseline instrumentation: npm download tracking, consuming-repo count (PRD §12.2)

---

## Phase 3: Code-to-Figma Pipeline & Drift Reporting

### Epic 10: Obake Figma Plugin (Sync)
**Owner:** Figma · **Deliverable:** Obake Figma Plugin (PRD §7.1) · **Blocked by:** Epics 1–5 (consumes `tokens.json`, `manifest.json`, compiled CSS)

- [ ] Parse stage: artifact ingestion + validation (TDD §7.1)
- [ ] Translate stage: SUIT → Figma mapping (block → Main Component, modifiers → Variants, `is-state` → `state` property, descendants → Auto Layout layers — TDD §7.2)
- [ ] Generate stage: variable collections **Ref** (single mode) / **Sys** (Light + Dark modes) / **Comp** (aliases), driven by `points_at`; Text Styles from typescale tokens
  - **AC:** switching a frame's mode Light↔Dark re-themes every instance with zero component edits (TDD §7.3); no component binds a Ref variable directly
- [ ] Validate stage: binding check — fail on detached styles or unbound fills
- [ ] Fidelity constraints: v1 layout patterns limited to Auto-Layout-expressible; untranslatable properties logged, never silently approximated (PRD §13 risk)

### Epic 11: CI Sync Workflow
**Owner:** Figma + Code (CI integration)

- [ ] Merge-triggered sync: artifact delta vs last-synced hash; skip when unchanged (TDD §7.4)
- [ ] Delta upsert ordering: variables before components; staged atomic library publish
  - **AC:** PR merge → library update < 2 minutes; a failed sync leaves the library on the previous consistent version and alerts
- [ ] `obake figma-sync` CLI command (CI entry point)
- [ ] Post-sync drift verification wired into the sync job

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
- [ ] Resolve PRD Open Question §17.7: one plugin with two modes vs two plugins (decision recorded here)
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

- [ ] Personal docs-site dashboard: per-consumer drift + library usage (PRD §11.5; data-source open question §17.8)
- [ ] `obake` CLI usage scan for consuming repos (flat-file usage reports)
- [ ] Namespace prefix strategy (trigger: first reported class collision)
- [ ] Versioned documentation (trigger: first breaking release)
