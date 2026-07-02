# Obake UI — Roadmap

**Status:** Active — Phase 1 in progress (as of 2026-07-01)
**Related Docs:** [Product Requirements](product-requirements.md) (§16) · [Technical Design](technical-design.md) · [Project Management Tracker](project-management.md)

This document is the high-level delivery sequence: phases, objectives, key deliverables, and exit criteria. Granular epics, tasks, owners, and acceptance criteria live in the [Project Management Tracker](project-management.md).

**Critical path:** the AI-readable token dictionary (`tokens.json`) and SUIT CSS refactors (Phase 1) gate the AI Skills and generation benchmark (Phase 2); the Figma plugins (Phase 3) consume `manifest.json`, `tokens.json`, and compiled CSS produced in Phases 1–2. Documentation generates from these same flat files and therefore ships incrementally alongside each phase — never as a trailing phase of its own.

---

## Phase 1: Architecture, Tokens & Compliance (Months 1–2) 🔄 In Progress

**Objective:** Make the codebase the machine-readable single source of truth — every token and component expressed in enforced, AI-parseable structure — so every later phase can generate from it.

**Key deliverables**
- Three-tier token system (`--ref-*` → `--sys-*` → `--comp-*`) with light/dark theming ✅
- Monorepo, Dart Sass build pipeline, utilities package, VitePress scaffold, manifest auto-generation ✅
- AI-readable `tokens.json` (with `ai_context`, `points_at`, metadata enforcement) from `generate-tokens.mjs`
- `obake lint` rule set live in CI (SUIT naming, token-tier rules, deprecated-bridge ban — TDD §5.2)
- All v1 components refactored to unprefixed SUIT CSS + `--comp-*` tokens (`_Button.scss` pattern)
- Generated docs: token reference (all three tiers, light/dark previews) and utility class reference

**Exit criteria**
- `tokens.json` covers 100% of runtime tokens with populated `description` + `ai_context`
- `obake lint` passes clean across all packages (zero `$cu-*`/`$su-*`/`$tu-*` usage, zero BEM/legacy naming)
- Token and utility docs pages generate from artifacts with no hand-authoring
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
- Docs coverage enforcement (build fails on any undocumented entry) + generated `llms.txt`
- Docs deploy on merge to main
- All `@obake-ui/*` packages published to npm (semver)

**Exit criteria**
- Every v1 component (PRD §7.2) meets the full Definition of Done (PRD §7.3) except Figma parity (Phase 3)
- AI generation benchmark ≥ 95% first-pass `obake lint` rate
- Documentation coverage at 100%, enforced in CI
- Packages installable from npm; docs site live and auto-deploying

---

## Phase 3: Code-to-Figma Pipeline & Drift Reporting (Months 5–6)

**Objective:** Close the loop to design — generate the Figma library from production CSS, keep it synced within 2 minutes of merge, surface documentation inside Figma, and measure drift across every surface pair.

**Key deliverables**
- Obake Figma Plugin: parse → translate → generate → validate pipeline (SUIT → components/variants/Auto Layout; token tiers → variable collections; themes → variable modes — TDD §7)
- CI sync workflow: merge-triggered delta sync, atomic library publish, < 2-minute budget
- Obake Figma Docs Plugin: in-Figma component docs, foundations (styles/variables) reference, drift badges
- Drift measurement across all three surface pairs (code ↔ Figma, code ↔ docs, Figma ↔ docs) writing `drift-report.json`
- Docs: drift dashboard page + per-component drift badges; Figma plugins install/usage docs

**Exit criteria**
- Full v1 component library generated in Figma from code, drift-clean (completes Definition of Done for all components)
- PR merge → Figma library update in < 2 minutes
- Drift < 5% variance on every surface pair, reported weekly to `drift-report.json`
- Drift dashboard live on docs site; drift badges visible in Figma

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

- Personal dashboard in the docs site: per-consumer drift reports + library usage (PRD §11.5)
- `obake` CLI usage scan for consuming repos (flat-file usage reports feeding the dashboard)
- Namespace prefix strategy for SUIT classes (trigger: first reported collision in a consuming app)
- Versioned documentation (triggered by first breaking release)
