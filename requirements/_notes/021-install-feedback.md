# Zero Two One — install feedback log

Working log kept while migrating Obake UI onto [zero-two-one](https://github.com/billdingwall/zero-two-one) `v1.0.0`.

Obake UI is a useful test case for the framework: a content-rich existing repo (npm monorepo, five packages, ~1,700 lines of requirements docs already written) exercising the **`migrate`** path rather than the well-trodden `scaffold` path.

Findings are filed upstream to `billdingwall/zero-two-one` via `npx 021 feedback`. Severity is judged by impact on *the next repo that migrates*, not on Obake UI specifically.

**Install context:** stack `claude`, phase `mvp`, design `obake-ui`, framework `1.0.0`.

---

## F1 — README's documented install command 404s on npm  [high]

**Hit at:** step 1, before install.

**Expected:** the README's first command, `npx zero-two-one-init --dry-run`, runs the init engine.

**Actual:** npm 404s. There is no package named `zero-two-one-init`; it is a *bin* inside the `zero-two-one` package, and `npx` resolves package names, not bin names, when nothing is installed locally.

**Evidence:**
```
$ npm view zero-two-one-init --json
npm error code E404
npm error 404 Not Found - GET https://registry.npmjs.org/zero-two-one-init - Not found
```
`package.json` declares `"bin": { "zero-two-one-init": "bin/init.js", "021": "bin/021.js" }`.

**Impact:** this is the first command in the README and in the Install section. Every new user hits it before anything else works.

**Suggested fix:** document `npx -p zero-two-one zero-two-one-init --dry-run`, or lead with `npm install --save-dev zero-two-one` (after which `npx zero-two-one-init` resolves the local bin and the README is correct as written). Alternatively publish a thin `zero-two-one-init` shim package.

---

## F2 — Entrypoint template hardcodes the Planning phase, contradicting the manifest  [high]

**Hit at:** step 3, reconciling `CLAUDE.md`.

**Expected:** a `--phase mvp` install produces an entrypoint doc consistent with the manifest it just wrote.

**Actual:** `CLAUDE.md` asserts the project is in the Planning stage regardless of `--phase`.

**Evidence:** `templates/ASSISTANT-Template.md:4`:
> `- The project is currently in the **Planning (Zero)** stage (which includes design & refinement).`

`scripts/init/render.js:16` documents that the claude render is deliberately byte-identity (`STACK_TOKENS.claude = {}`), so no substitution occurs and the line survives verbatim. Meanwhile `.zero-two-one.json` records `phase: mvp`.

**Impact:** higher than it looks. `CLAUDE.md` is the *first* thing the coding agent reads, and the framework's stated purpose is orienting that agent. Line 8 of the same template tells the agent to "rely on your internal memory first to understand the current phase" — so a wrong phase assertion four lines above is exactly the input most likely to be trusted and least likely to be re-checked.

**Suggested fix:** make the phase sentence a render token in `STACK_TOKENS` (or a `{{phase}}` substitution applied in `renderEntrypoint`), populated from the resolved phase. Failing that, drop the phase claim from the template entirely and let line 8's "verify with `npx 021 status`" be the only source.

---

## F3 — Migrate is blind to requirements docs that aren't already canonically named  [high]

**Hit at:** step 2/5 — the core friction of this whole migration.

**Expected:** migrate mode notices that a repo already has PRD/TDD/roadmap/backlog content under different filenames, and at minimum says so.

**Actual:** duplicate detection is exact-dest only (`scripts/init/migrate/duplicates.js:49` — `findCollisions` filters `userDocMappings` by `fs.existsSync(dest)`). Obake UI's existing docs are named:

| existing | framework equivalent |
|---|---|
| `requirements/product-requirements.md` (528 lines) | `requirements/01-PRD.md` |
| `requirements/technical-design.md` (786 lines) | `requirements/03-TDD.md` |
| `requirements/roadmap.md` (104 lines) | `requirements/05-ROADMAP.md` |
| `requirements/project-management.md` (280 lines) | `requirements/04-BACKLOG.md` |

None match, so none are detected. Init writes five empty templates directly alongside ~1,700 lines of equivalent content and reports it as five clean creates.

**Evidence:** dry-run output lists `create requirements/01-PRD.md (instantiate from template)` … `05-ROADMAP.md`, with no mention of the four existing docs. Only `CLAUDE.md`, `DESIGN.md`, `README.md` register as collisions.

**Impact:** the repo silently ends up with two competing sources of truth per document — which is the precise failure mode the framework exists to prevent. A less careful adopter would commit that state and only notice weeks later when the empty PRD and the real one disagree. It also quietly undermines `021 qa`, which passes on the *existence* of `01-PRD.md` without noticing it is an untouched template.

**Suggested fix, in ascending order of effort:**
1. **Report-only (cheap, most of the value):** during migrate, list any `requirements/*.md` that is *not* a canonical name and flag it as probable un-migrated content — "4 existing requirements docs were not recognized; if these correspond to the PRD/TDD/etc., migrate their content before relying on `021 qa`."
2. **Alias table:** map common names (`product-requirements`, `prd`, `technical-design`, `tdd`, `architecture`, `roadmap`, `backlog`, `project-management`) to canonical dests and offer them through the existing `archive|update|leave` prompt.
3. **Emptiness check in QA:** have `run-qa.sh`'s `check_key_docs` fail on a doc that is byte-identical to its template, not just on a missing one.

---

## F4 — `init --design <system>` records the value but doesn't generate the mapping  [medium]

**Hit at:** step 4.

**Expected:** `--design obake-ui` at init time produces a DESIGN.md with the bring-your-own mapping section filled in.

**Actual:** init only records `tools.design` in the manifest (`scripts/init/index.js:44`, `resolveTools`). The DESIGN.md mapping section stays as the template placeholder until a *separate* `npx 021 design set obake-ui` is run — which nothing in the init output mentions.

**Impact:** low blast radius, but the two commands taking the same value and doing different halves of the job is a genuine trap. An adopter who passes `--design` reasonably assumes it took effect.

**Suggested fix:** have init call the same code path as `021 design set` when `--design` is passed and is not `none`; or, minimally, print "design recorded as `<system>` — run `npx 021 design set <system>` to generate the DESIGN.md mapping."

---

## F5 — QA hard-fails on `npm init`'s stock placeholder test script  [medium]

**Hit at:** step 7.

**Expected:** a repo with no tests yet reports "no tests configured" and does not fail the suite on that basis.

**Actual:** at phase `mvp`/`growth`, `run_code_qa()` runs `npm run test --if-present` and exits 1 on any non-zero status (`scripts/run-qa.sh:37-44`). `npm init`'s default script is:
```json
"test": "echo \"Error: no test specified\" && exit 1"
```
which is present in a large share of real repos. `021 qa` therefore reports **"FAIL: Unit tests failed"** — which is not true; there are no tests to fail.

**Impact:** the first `021 qa` on a freshly migrated repo fails with a misleading message, and the fix (edit an unrelated npm script) is not discoverable from the output.

**Suggested fix:** detect the stock placeholder, or treat "no test script / placeholder" as a distinct `WARN: no test suite configured` outcome rather than a failure. `--if-present` already encodes the intent that a missing script is fine; a placeholder that exits 1 defeats it.

---

## F6 — Non-TTY runs take silent defaults, on the documented recommended path  [medium]

**Hit at:** step 2.

**Expected:** when init cannot prompt, it says which decisions it made on the user's behalf.

**Actual:** `canPrompt()` requires `process.stdin.isTTY && process.stdout.isTTY` (`scripts/init/migrate/interview.js:23`). Under an AI assistant there is no TTY, so `resolveDuplicate` silently returns `leave` for every collision and `resolvePhase` silently returns the inferred phase (`:66`) — with nothing printed to indicate a default was taken rather than a choice made.

**Impact:** the README says init is "**assistant-led** — the recommended path is to ask your assistant to run it". That path is precisely the one where every prompt is skipped invisibly. A user who asks their agent to install the framework gets `leave` on their CLAUDE.md — a defensible default, but one they were never told about, and which leaves the framework's own router unread by the agent.

**Suggested fix:** when `!canPrompt(opts)` and no explicit flag covered a decision, log it — e.g. `note: no TTY; CLAUDE.md → leave (default). Re-run with --dup CLAUDE.md=update to change.` The safe default is right; the silence is the problem.

---

## F9 — `--dup update` writes imported content outside the only markers that protect it  [medium]

**Hit at:** step 3.

**Expected:** content preserved by `--dup update` survives a later `--upgrade` / re-render.

**Actual:** `update` writes `{framework}\n\n## Imported content\n\n{userContent}` (`scripts/init/migrate/duplicates.js:116`). But the region the framework actually promises to carry across re-renders is the marker-bounded one that `extractLocalSection` reads (`scripts/init/render.js:41`):
```
<!-- 021:local:start --> … <!-- 021:local:end -->
```
So the merge strategy and the preservation mechanism disagree: `update` puts the user's content in the one place the renderer does *not* know to keep.

**Impact:** deferred rather than immediate — it bites on the first `--upgrade`, when it is least expected and hardest to attribute.

**Suggested fix:** have `update` emit the imported content wrapped in `021:local:*` markers for entrypoint docs (`action: 'render'`), so the two mechanisms agree by construction.

---

## F7 — ~110 framework files vendored into the consumer repo root  [low]

**Observation, not a bug.** Init creates 110 files at the repo root across `scripts/`, `skills/`, `workflow/`, `templates/`, `hooks/`, `.github/`, `.claude/commands/`.

For a published design-system monorepo like Obake UI — whose root is otherwise `packages/`, `site/`, and a handful of docs — this materially changes the shape of the repo and blurs the line between product code and process tooling for contributors. Committing it is a deliberate choice we are making with eyes open.

**Worth a maintainer's view on:** whether a leaner consumer footprint is feasible (resolving `scripts/` and `templates/` from `node_modules/zero-two-one` and vendoring only what the user is expected to edit), or whether full vendoring is a load-bearing design decision — plausibly it is, since it makes the install self-contained and diffable. If it is intentional, saying so explicitly in the README would set expectations.

---

## F8 — Framework feedback issue template installed into the consumer repo  [low]

`.github/ISSUE_TEMPLATE/021-feedback.yml` ships as part of Layer 1 (`scripts/init/classes.js:29` — `.github` is in `LAYER1_DIRS`), so it lands in every consuming repo.

The result: Obake UI's GitHub issue picker now offers "021 Feedback — Feedback from an installed Zero Two One framework repo", inviting *Obake UI's* users to file *framework* bugs on the *Obake UI* tracker. Meanwhile `021 feedback` correctly posts to `billdingwall/zero-two-one` (`scripts/feedback.js:27`), so the template isn't even the mechanism that gets used.

**Suggested fix:** keep `021-feedback.yml` in the framework repo only, and exclude it from the installed `.github` surface. The `bug_report.md` / `feature_prd.md` templates are genuinely useful to consumers; this one is not.

---

## F10 — `021 design set` silently discards hand-authored mapping content  [medium]

**Hit at:** step 4, immediately after reconciling `DESIGN.md`.

**Expected:** either the existing mapping content is preserved/merged, or the command warns that it is about to replace a populated section.

**Actual:** the section is regenerated from the template unconditionally, and a filled-in table is destroyed with no warning, no diff, and no backup. Output is a cheerful `DESIGN.md "Design System Mapping" section updated`.

**Evidence:** during `--dup DESIGN.md=update` reconciliation we filled the mapping table with real `--sys-*` assignments (`--sys-color-primary`, `--sys-typescale-body-size`, …). Running `npx 021 design set obake-ui` afterwards replaced all six populated rows with the empty BYO template:
```
| primary color | | |
| surface color | | |
```
The replacement is by design — `scripts/design.js` precedence is markers → unmarked `## Design System Mapping` heading → append — and our hand-written section matched the unmarked-heading branch. The behavior is *correct*; the silence is the problem.

**Why it bites:** the ordering trap is baked into the workflow. `021 design set`'s own "Next (assistant-guided)" output says *"Fill the role → token assignments in the mapping table"* — i.e. fill it **after**. But an adopter arriving via `--dup update` reconciliation naturally fills the table *while* editing DESIGN.md, before ever learning that a separate `design set` step exists (see **F4** — nothing during init mentions it). The two instructions are individually reasonable and jointly a footgun.

**Suggested fix:** when the target section is non-empty and differs from the template, either (a) refuse and print the diff, requiring `--force`, or (b) preserve populated table rows and fill only blank ones. At minimum, print `note: replaced N populated rows` instead of a bare "updated".

---

## F11 — Roadmap/backlog templates assume an app shape that a design system doesn't have  [low]

**Hit at:** step 5, migrating `roadmap.md` → `05-ROADMAP.md` and `project-management.md` → `04-BACKLOG.md`.

**Observation, not a defect.** Two structural assumptions in the templates didn't fit:

1. **`05-ROADMAP.md` assumes discrete named releases** backed by per-release files in `requirements/_releases/`, summarized in a table. Obake UI's roadmap is **time-boxed phases** carrying objective / key deliverables / exit criteria. The phase *is* the release unit, and a phase section already contains everything a release file would. We kept the phase narrative and added the MVP Releases table as a navigation summary pointing at phase anchors rather than at `_releases/` files that would only duplicate them.

2. **`04-BACKLOG.md` assumes a flat task table** (`Description · Status · Ownership · Release`). Obake UI's backlog is **epics grouped by phase**, where each task's acceptance criteria are the contract Speckit decomposes into specs. Flattening to one table would sever each task from the Definition of Done it is tested against — a real loss. We kept the epic structure and added the framework's `Current Phase`, `Refinement Cycles`, and `Changelog` sections around it.

**Suggested fix:** none required — the templates are reasonable defaults and adapting them was cheap. But it's worth a line in the docs saying the templates are *shapes to adapt*, not schemas to conform to, and that `021 qa` checks document **existence**, not structure. Without that, an adopter may assume the flat table is load-bearing and destroy structure to match it. If a stronger signal is wanted, the ownership lenses (`Eng`/`PM`/`Design`) are the part that genuinely doesn't generalize — a design system's "Design" lens is the product, not a reviewer role.

---

## F12 — A freshly migrated repo cannot pass `021 qa`, by construction  [high]

**Hit at:** step 9, verification — the first `npx 021 qa` after a clean, successful migration.

**Expected:** a repo that has just completed migration passes the QA suite, or reports an actionable warning.

**Actual:** exits 1.

```
Detected Lifecycle Phase: 1
Phase 1 (MVP Build): Running Full Code QA...
PASS: Cohesive PRD/EDD/TDD set present.
Running Unit Tests...
Running Accessibility (a11y) Checks...
PASS: A11y checks completed (mocked).
Running Spec Compliance check...
FAIL: No specifications found in specs/. Code implementation requires specs.
$ echo $?
1
```

**Why this is structural, not a misconfiguration.** The three facts are individually correct and jointly a deadlock:

1. Migrate infers `phase: mvp` from the presence of code (`detect.js:112`, `hasSubstantialCode`) — correct, the repo has five packages of it.
2. Phase `mvp` runs `run_code_qa`, which requires a non-empty `specs/` (`run-qa.sh:52`).
3. `specs/` is deliberately excluded from the install surface — *"each project authors its own specs"* (`classes.js:57`, `EXCLUDED_DIRS`).

So **every** existing code repo that migrates lands at `mvp` with zero specs and fails QA on its first run. Spec Kit adoption is the thing you are migrating *toward*; requiring specs to already exist inverts the order. The failure is also the *last* line of the run, so it reads as "the migration broke something".

**Impact:** high — it is the first verification an adopter performs, and the framework's own getting-started flow points at `021 qa`. Failing there undermines confidence in an install that actually succeeded (`021 doctor` reports `✓ no drift` on the same tree).

**Suggested fix:** distinguish *"no specs authored yet"* from *"implementation code exists whose spec is missing"* — only the second is the defect this check is meant to catch. Concretely:
- `specs/` absent or empty → `WARN: no specs yet — author one with /speckit-specify` and **do not** fail; or
- fail only when the current branch matches `^[0-9]{3}-` and its spec is missing/unapproved, which is exactly what the pre-commit gate already checks (`hooks/pre-commit:40`) and would make the two enforcement points consistent.

Migrate already knows this state — `speckitReuse()` computes the spec count during detection (`migrate/index.js:45`) — so it could also warn at install time: *"phase mvp with 0 specs; `021 qa` will report the spec surface as missing until the first spec is authored."*

---

## Verification results (post-migration)

| Check | Result |
|---|---|
| `npx 021 status` | ✅ Phase 1 — MVP Build, manifest-sourced |
| `npx 021 doctor` | ✅ `✓ no drift` |
| `npx 021 qa` | ❌ exit 1 — spec compliance only (see **F12**); PRD/EDD/TDD set and a11y pass |
| `npx 021 spec status list` | ✅ resolves cleanly, reports no specs |
| `npx zero-two-one-init --dry-run` (re-run) | ✅ idempotent — `2 merge, 113 skip`, 0 creates |
| `npm run build` | ✅ exit 0 — variables → utilities → components; `tokens.json` + CSS emitted |
| `README.md` untouched by init | ✅ `--dup README.md=leave` honoured; later link updates were ours, deliberate |
| Pre-commit hook | ✅ installed (`hook: direct`), non-blocking on this branch |

## F13 — `021 feedback` swallows a title beginning with `--`  [low]

**Hit at:** step 9, while filing F9 upstream.

`parseArgs` treats any argv entry starting with `-` as an option (`scripts/feedback.js:40`), so a legitimate title starting with a flag name is discarded and only usage prints:

```
$ npx 021 feedback "--dup update writes imported content outside …" --body "…" --submit
Usage: 021 feedback "<title>" [--body <text>] [--submit]
```

Self-demonstrating: the title naturally began with the very flag being reported. Worked around by retitling to `dup=update …`.

**Suggested fix:** support `--title <text>`, honour a `--` separator, or accept a `-`-leading positional when `title === null`.

---

## Filed upstream

All findings filed to [`billdingwall/zero-two-one`](https://github.com/billdingwall/zero-two-one/issues) on 2026-07-25 via `npx 021 feedback --submit` (transport: `gh`).

| Finding | Sev | Issue |
|---|---|---|
| F1 — README install command 404s | high | [#14](https://github.com/billdingwall/zero-two-one/issues/14) |
| F2 — ASSISTANT template hardcodes Planning phase | high | [#15](https://github.com/billdingwall/zero-two-one/issues/15) |
| F3 — migrate blind to non-canonical requirements docs | high | [#16](https://github.com/billdingwall/zero-two-one/issues/16) |
| F12 — fresh migrate cannot pass `021 qa` | high | [#17](https://github.com/billdingwall/zero-two-one/issues/17) |
| F4 — `--design` doesn't generate the mapping | med | [#18](https://github.com/billdingwall/zero-two-one/issues/18) |
| F5 — placeholder test script reported as failure | med | [#19](https://github.com/billdingwall/zero-two-one/issues/19) |
| F6 — non-TTY silent defaults | med | [#20](https://github.com/billdingwall/zero-two-one/issues/20) |
| F9 — `dup=update` writes outside preserved markers | med | [#21](https://github.com/billdingwall/zero-two-one/issues/21) |
| F10 — `design set` discards hand-authored content | med | [#22](https://github.com/billdingwall/zero-two-one/issues/22) |
| F7, F8, F11, F13 — batched migrate-path notes | low | [#23](https://github.com/billdingwall/zero-two-one/issues/23) |
