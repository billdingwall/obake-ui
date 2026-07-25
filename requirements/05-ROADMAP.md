# Obake UI — Roadmap

**Status:** Active — Phase 1 in progress (as of 2026-07-02)
**Related Docs:** [Product Requirements](01-PRD.md) (§16) · [Technical Design](03-TDD.md) · [Project Management Tracker](04-BACKLOG.md)

This document is the high-level delivery sequence: phases, objectives, key deliverables, and exit criteria. Granular epics, tasks, owners, and acceptance criteria live in the [Project Management Tracker](04-BACKLOG.md), as does the **Open Questions & Blockers register** — every open question is mapped there to the phase it blocks or affects.

**Delivery model:** all phases are executed **AI-agent-first** (PRD §9, TDD §6.4): GitHub Speckit decomposes epic acceptance criteria into task specs, Claude Code implements (Google Antigravity for browser-verified work), the gate pipeline verifies, and the human domain leads review and merge. Establishing this workflow is itself the first milestone (Epic 0).

**Critical path:** the agent delivery environment (Epic 0) comes first — every subsequent epic executes through it. The AI-readable token dictionary (`tokens.json`), the theme config layer, and the SUIT CSS refactors (Phase 1) gate the AI Skills and generation benchmark (Phase 2); the Figma plugins (Phase 3) consume `manifest.json`, `tokens.json`, and compiled CSS produced in Phases 1–2. Documentation and the Kitchen Sink prototype generate from these same flat files and therefore ship incrementally alongside each phase — never as a trailing phase of their own.

---

## MVP Releases

*Summary view. **The release unit for Obake UI is the phase**, so each row links to its phase section below rather than to a separate `requirements/_releases/` file — the phase sections already carry objective, deliverables, and exit criteria, which is exactly what a release file would hold. Detail belongs there; this table is navigation only.*

| Release | Description | Status | Priority | Dependency | Phase |
|---|---|---|---|---|---|
| [mvp-1](#phase-1-architecture-tokens--compliance-months-12--in-progress) | Architecture, tokens & compliance — the machine-readable source of truth | 🔄 In Progress | P0 | — | MVP Build |
| [mvp-2](#phase-2-components-ai-skills--automated-docs-months-34) | Components, AI Skills & automated docs — the consumable system | ◻ Planned | P0 | mvp-1 | MVP Build |
| [mvp-3](#phase-3-code-to-figma-pipeline--drift-reporting-months-56) | Code-to-Figma pipeline & drift reporting — closing the loop to design | ◻ Planned | P1 | mvp-2 | MVP Build |

v1.0 ships at the end of mvp-3, when every component meets the full Definition of Done (PRD §7.3) including Figma parity. [Phase 4](#phase-4-bi-directional-sandbox-months-7--exploratory) is explicitly **not** an MVP release — it is post-v1.0 exploration and belongs to Growth.

---

## Phase 1: Architecture, Tokens & Compliance (Months 1–2) 🔄 In Progress

**Objective:** Stand up the delivery machine and make the codebase the machine-readable single source of truth — every token and component expressed in enforced, AI-parseable structure — so every later phase can generate from it.

**Key deliverables**
- **AI agent delivery environment operational** (Epic 0): `CLAUDE.md` agent instructions, Speckit spec pipeline from tracker acceptance criteria, Antigravity workspace for browser-verified tasks, agents running `obake lint`/`obake build` pre-flight
- Three-tier token system (`--ref-*` → `--sys-*` → `--comp-*`) with light/dark theming ✅
- Monorepo, Dart Sass build pipeline, utilities package, VitePress scaffold, manifest auto-generation ✅
- AI-readable `tokens.json` (with `ai_context`, `points_at`, metadata enforcement) from `generate-tokens.mjs`
- **SCSS theme config layer** (`_theme.config.scss`): seed + role override groups, `obake build --theme`, themed values flowing into CSS and `tokens.json` in one run (TDD §3.6)
- `obake lint` rule set live in CI (SUIT naming, token-tier rules, deprecated-bridge ban, `theme/valid-keys` — TDD §5.2)
- All v1 components refactored to unprefixed SUIT CSS + `--comp-*` tokens (`_Button.scss` pattern)
- **Kitchen Sink prototype v1** (`obake prototype`): single static page rendering all tokens, utilities, and refactored components with light/dark toggle and `--theme` preview (TDD §8.4)
- Generated docs: token reference (all three tiers, light/dark previews), utility class reference, theming guide incl. config key reference

**Exit criteria**
- First fully agent-authored PR merged through all gates with review-only human input
- `tokens.json` covers 100% of runtime tokens with populated `description` + `ai_context`
- Theme config round trip: a custom theme produced by editing only the config file propagates consistently to compiled CSS, `tokens.json`, and the Kitchen Sink preview; unknown config keys fail the build
- Kitchen Sink generates from artifacts on every build (tokens + utilities + all refactored components)
- `obake lint` passes clean across all packages (zero `$cu-*`/`$su-*`/`$tu-*` usage, zero BEM/legacy naming)
- Token, utility, and theming docs pages generate from artifacts with no hand-authoring
- Lint gate blocking merges in CI

---

## Phase 2: Components, AI Skills & Automated Docs (Months 3–4)

**Objective:** Ship the consumable system — complete components with Web Component wrappers meeting the full Definition of Done, AI Skills that achieve measurable zero-shot generation, and documentation coverage enforced as a build gate.

**Key deliverables**
- Web Component wrappers (Light DOM, class-parity with static patterns) for all interactive v1 components
- Accessibility baseline wired into CI (keyboard, ARIA pattern, AA contrast — PRD §7.3/§7.5)
- `@obake-ui/ai-skills`: Component Generation, Token Lookup, Design QA skills
- AI generation benchmark prompt suite (makes the ≥95% first-pass target measurable per release)
- Docs: per-component pages (live example, SUIT class API, tokens, WC API), CLI reference, AI Skills usage pages
- Docs coverage enforcement (build fails on any undocumented entry, incl. Kitchen Sink freshness) + generated `llms.txt`
- **Kitchen Sink completeness**: 100% of manifest entries rendered with full modifier × state matrices
- Docs deploy on merge to main
- All `@obake-ui/*` packages published to npm (semver)

**Exit criteria**
- Every v1 component (PRD §7.2) meets the full Definition of Done (PRD §7.3) except Figma parity (Phase 3)
- AI generation benchmark ≥ 95% first-pass `obake lint` rate
- Documentation coverage at 100%, enforced in CI — including 100% of manifest entries on the Kitchen Sink
- Packages installable from npm; docs site live and auto-deploying
- Phase-blocking open questions resolved per the tracker register: OQ-1 (skills distribution), OQ-3 (versioning contract), OQ-4 (a11y audit depth — must be resolved before v1.0)

---

## Phase 3: Code-to-Figma Pipeline & Drift Reporting (Months 5–6)

**Objective:** Close the loop to design — generate the Figma library from production CSS, keep it synced within 2 minutes of merge, surface documentation inside Figma, and measure drift across every surface pair.

**Key deliverables**
- Obake Figma Plugin: parse → translate → generate → validate pipeline (SUIT → components/variants/Auto Layout; token tiers → variable collections; themes — incl. theme-config custom themes — → variable modes — TDD §7)
- CI sync workflow: merge-triggered delta sync, atomic library publish, < 2-minute budget
- Obake Figma Docs Plugin: in-Figma component docs, foundations (styles/variables) reference, drift badges
- Drift measurement across all three surface pairs (code ↔ Figma, code ↔ docs, Figma ↔ docs) writing `drift-report.json`
- Docs: drift dashboard page + per-component drift badges; Figma plugins install/usage docs

**Exit criteria**
- Full v1 component library generated in Figma from code, drift-clean (completes Definition of Done for all components)
- PR merge → Figma library update in < 2 minutes
- Drift < 5% variance on every surface pair, reported weekly to `drift-report.json`
- Drift dashboard live on docs site; drift badges visible in Figma
- Phase-blocking open questions resolved per the tracker register: OQ-2 (sync granularity edge cases), OQ-7 (one plugin or two)

---

## Phase 4: Bi-Directional Sandbox (Months 7+) — Exploratory

**Objective:** Explore design-to-code: structural changes made in a Figma sandbox arrive in the codebase as reviewable PRs, with code remaining the source of truth. Not a v1.0 commitment (PRD §4 non-goals).

**Key deliverables**
- Figma sandbox → auto-generated PR workflow
- Conflict detection and resolution policy (code wins; PR review is the merge gate)
- Designer review/approval flow

**Exit criteria (exploration, not release)**
- End-to-end demo: a sandbox edit produces a lint-passing PR
- Documented go/no-go recommendation for productizing bi-directional sync

---

## v2 Candidates (not committed)

*Held here for roadmap context only. The canonical home for uncommitted work is the [v2 / Growth Backlog](04-BACKLOG.md#backlog-v2-candidates-not-committed) — items are pulled from there into a release, never the reverse.*

- Personal dashboard in the docs site: per-consumer drift reports + library usage (PRD §11.5; data source: tracker OQ-8)
- `obake` CLI usage scan for consuming repos (flat-file usage reports feeding the dashboard)
- Namespace prefix strategy for SUIT classes (trigger: first reported collision in a consuming app — tracker OQ-5)
- Versioned documentation (triggered by first breaking release — tracker OQ-6)

---

## Transition Note

When the MVP Build exit gate passes (v1.0 released at the end of mvp-3, QA green), this roadmap changes shape: the MVP Releases table above freezes as history, and a **Releases (Growth)** section takes over, pulling prioritized items from [`04-BACKLOG.md`](04-BACKLOG.md). Phase 4 (bi-directional sandbox) is the first candidate to be pulled. Growth-phase feature ideas live in the backlog — not here — until they are pulled into a release.

Promote the manifest with `npx zero-two-one-init --phase growth` at that point, so `021 qa` switches to the growth suite.

## Changelog

- **2026-07-25** — Migrated from `roadmap.md` to the Zero Two One canonical name `05-ROADMAP.md`. Added the MVP Releases summary table (phase = release unit) and this Transition Note; updated all cross-doc links to canonical filenames. Content otherwise unchanged.
- **2026-07-02** — Roadmap restructured around the AI-agent-first delivery model; Epic 0 (agent delivery environment) established as the critical path.
