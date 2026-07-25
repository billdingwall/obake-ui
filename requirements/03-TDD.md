# Obake UI — Technical Design

**Status:** Draft v2.1 (refined 2026-07-02, aligned with [PRD v0.5](01-PRD.md))
**Related Docs:** [Product Requirements](01-PRD.md) · [Roadmap](05-ROADMAP.md) · [Project Management Tracker](04-BACKLOG.md)

> Open questions affecting this design are tracked exclusively in the [Project Management Tracker's Open Questions & Blockers register](04-BACKLOG.md#open-questions--blockers) (referenced below as OQ-*n*), mapped to the roadmap phases they block.

## 1. Architecture Philosophy

Obake UI is architected around one invariant: **production code is the single source of truth.** Every other surface — the Figma library, the documentation site, the Kitchen Sink prototype, the in-Figma docs plugin, and the context AI assistants consume — is a *build artifact* derived from code. Nothing is hand-synchronized; anything hand-synchronized would drift.

Four architectural rules follow from this:

1. **Everything downstream is generated.** The build emits machine-readable flat files (`tokens.json`, `manifest.json`, `drift-report.json`), and every downstream surface is a renderer of those files.
2. **Compliance is mechanical.** SUIT CSS naming and token-tier rules are enforced by `obake lint`, so "compliant" is a verifiable build state — for human and AI contributions equally.
3. **AI agents are first-class consumers.** Artifacts are designed for LLM parsing (flat structure, explicit relationships, embedded `ai_context` metadata), not retrofitted for it. An agent must be able to learn the system, generate against it, and verify its own output using only flat files and the CLI.
4. **The system is built by its own target users.** Delivery is executed by AI coding agents — Claude Code, Google Antigravity, GitHub Copilot/Speckit (§6.4) — passing through exactly the same gates as any contribution. The enforcement pipeline is therefore exercised continuously by the development process itself.

### System touchpoint map

```mermaid
graph TB
    AI["AI agents<br/>(AI Skills + obake lint)"]

    subgraph CODE["Codebase — single source of truth"]
        SCSS["SCSS sources<br/>(SUIT CSS partials)"]
        WC["Web Component wrappers"]
        ART["Flat-file artifacts<br/>tokens.json · manifest.json"]
    end

    DOCS["Documentation site<br/>(generated Markdown → VitePress)"]
    KS["Kitchen Sink prototype<br/>(kitchen-sink.html)"]
    FIGMA["Figma component library<br/>(components, styles, variables)"]
    FDOC["Figma Docs Plugin<br/>(read-only renderer)"]
    DRIFT["drift-report.json"]

    AI -->|generation & refactors| SCSS
    ART -->|context| AI
    SCSS -->|build| ART
    WC -->|manifest registration| ART
    ART -->|docs pipeline| DOCS
    ART -->|prototype generator| KS
    ART -->|sync plugin| FIGMA
    DOCS ---|same corpus| FDOC
    FDOC -->|renders inside| FIGMA

    SCSS <-.->|drift check| FIGMA
    SCSS <-.->|drift check| DOCS
    FIGMA <-.->|drift check| DOCS
    DRIFT -->|published to| DOCS
    DRIFT -->|published to| FDOC
```

Solid arrows are generation flows — always downstream of code. Dashed lines are the drift checks (§9) that verify each surface pair agrees. The Kitchen Sink has no drift check of its own: it is regenerated from the artifacts on every build and gated for freshness (`docs/coverage`), so it cannot diverge.

## 2. Monorepo & Package Architecture

### 2.1 Repository layout

```
obake-ui/
├── package.json              # private root: npm workspaces + build orchestration
├── packages/
│   ├── variables/            # @obake-ui/variables — tokens, themes, fonts, Sass API
│   │   └── scss/_theme.config.scss   # centralized theme config (override layer, §3.6)
│   ├── utilities/            # @obake-ui/utilities — utility classes (u-*), reset, base type
│   ├── components/           # @obake-ui/components — component CSS + Web Components
│   ├── cli/                  # @obake-ui/cli — build, lint, manifest, prototype, figma-sync
│   └── ai-skills/            # @obake-ui/ai-skills — LLM context prompts
├── site/                     # VitePress documentation (private workspace)
│   └── scripts/              # generate-pages.mjs, generate-prototype.mjs
├── requirements/             # product docs, brand assets, roadmap, tracker
└── CLAUDE.md                 # AI agent instructions (delivery workflow, §6.4)
```

### 2.2 Package dependency graph

```mermaid
graph TD
    VAR["@obake-ui/variables<br/>(no dependencies)"]
    UTIL["@obake-ui/utilities"]
    COMP["@obake-ui/components"]
    CLI["@obake-ui/cli"]
    SKILLS["@obake-ui/ai-skills<br/>(standalone — context files only)"]

    VAR --> UTIL
    VAR --> COMP
    VAR --> CLI
    COMP --> CLI
```

- **`variables` has no dependencies** and must build first — utilities and components resolve `pkg:@obake-ui/variables` at compile time.
- **Components and utilities are peers.** Components never `@use` utility classes; utilities never reference component tokens.
- **`cli` depends on `variables` + `components`** because it orchestrates their builds and validates their output.
- **`ai-skills` is standalone** — pure context files with no build step, but its content references the artifacts the other packages emit.

### 2.3 Build orchestration

Dart Sass is the only build tool (`sass` as a root devDependency). The root `package.json` runs builds **in dependency order**:

```sh
npm run build   # variables → utilities → components
```

| Package | Build command | Notes |
|---|---|---|
| variables | `sass scss/styles.scss:dist/variables.css --no-source-map --load-path=../../node_modules` | Self-contained; also runs `generate-tokens.mjs` (applies the theme config, §3.6) |
| utilities | `sass scss/index.scss:dist/utilities.css --pkg-importer=node --no-source-map` | Resolves `pkg:@obake-ui/variables` |
| components | `sass scss/index.scss:dist/components.css --pkg-importer=node --no-source-map` | Resolves `pkg:@obake-ui/variables`; also runs `generate-manifest.mjs` |

**Key mechanics:**
- **`pkg:` importer:** `@use "pkg:@obake-ui/variables"` resolves via workspace symlink + `exports.sass` in each `package.json`.
- **`@use` vs `@forward`:** Bundle indexes `@use` partials (emits CSS). `@forward` re-exports Sass APIs without emitting.
- **Dual output:** Each package ships compiled `dist/*.css` *and* its `scss/` source, so consumers can take pre-built CSS or integrate at the Sass level (including theme config overrides via `@use … with`, §3.6).
- **Prototype output:** `obake prototype` (§8.4) runs after the package builds and emits the Kitchen Sink from the fresh artifacts.

### 2.4 Runtime CSS load order

Consumers load three stylesheets in strict order:

```css
@import "@obake-ui/variables/styles";   /* 1. tokens + themes + fonts */
@import "@obake-ui/utilities/styles";   /* 2. reset, base type, utilities */
@import "@obake-ui/components/styles";  /* 3. components */
```

### 2.5 Web Component wrapping (Light DOM)

Interactive components ship vanilla Custom Element wrappers — **no Lit, no Shadow DOM**. The wrapper's job is behavior (state toggling, events, ARIA wiring), not styling: it renders the *identical* SUIT CSS structure as the static HTML pattern into the Light DOM, so the global component stylesheet applies unmodified.

```javascript
// packages/components/src/obake-button.js
export class ObakeButton extends HTMLElement {
  connectedCallback() {
    // Renders the same SUIT structure as the static pattern:
    // <button class="Button Button--filled"><span class="Button-label">…</span></button>
    this.render();
  }
  static get observedAttributes() { return ['variant', 'disabled']; }
  // attribute changes remap to SUIT modifiers/states: variant="filled" → .Button--filled,
  // disabled → .is-disabled
}
customElements.define('obake-button', ObakeButton);
```

Usage: `<obake-button variant="outlined">Click me</obake-button>`

**Why Light DOM:** (1) the CSS-only styling layer stays the single styling mechanism — no style duplication into shadow roots; (2) SUIT class output remains inspectable by the manifest generator, the linter, and the Figma parser; (3) consumers can style-override via the documented `--comp-*` custom properties without piercing a shadow boundary.

**Parity invariant:** the wrapper must emit exactly the classes the static pattern documents. `obake lint` includes a parity check (§5.2, rule `wc/class-parity`) comparing wrapper output against the manifest's registered pattern.

## 3. Token Architecture & Pipeline

### 3.1 Three-tier flow

Pipeline: **raw value → `--ref-*` → `--sys-*` → `--comp-*` → component CSS**

| Tier | Prefix | Theme-aware? | Pointing rule |
|---|---|---|---|
| Reference | `--ref-*` | No | Raw palette/scales. Never points at another token. |
| System | `--sys-*` | Yes (light/dark) | Semantic roles. Always points at `--ref-*`. |
| Component | `--comp-*` | Inherited | Scoped per component. Always points at `--sys-*`. |

```scss
// Component partials follow the canonical pattern (_Button.scss is the reference):
@use "pkg:@obake-ui/variables" as *;

.Button {
  --comp-button-background: var(--sys-color-primary);
  background: var(--comp-button-background);
}
```

Every visual property resolves through this chain. That is what makes runtime theming (§7.3), Figma variable mapping (§7.2), and AI token lookup (§6) mechanical rather than interpretive.

**Color states** use `color-mix(in srgb, var(--sys-...), black N%)` — never Sass `scaleColor()` — so state colors stay runtime-themeable.

### 3.2 Generation pipeline (`generate-tokens.mjs`)

A single generator script consumes the token source definitions **plus the resolved theme config (§3.6)** and emits **both** representations atomically, so the CSS and the AI dictionary can never disagree:

```mermaid
graph LR
    SEED["Seed definitions<br/>(brand colors, type scale,<br/>spacing grid, motion)"]
    CONF["_theme.config.scss<br/>(seed + role overrides, §3.6)"]
    HCT["HCT palette generation<br/>@material/material-color-utilities"]
    GEN["generate-tokens.mjs"]
    SCSSOUT["scss/_color-tokens-generated.scss<br/>(CSS custom properties,<br/>:root + [data-theme='dark']<br/>+ theme override block)"]
    JSONOUT["dist/tokens.json<br/>(flattened dictionary<br/>+ ai_context metadata,<br/>themed values)"]

    CONF --> GEN
    SEED --> HCT --> GEN
    SEED --> GEN
    GEN --> SCSSOUT
    GEN --> JSONOUT
```

- **HCT color generation:** reference palettes derive from seed colors via `@material/material-color-utilities`, preserving tonal relationships and contrast across light/dark. Config-supplied seeds feed the same generator, so a themed `--ref-*` palette keeps its tonal guarantees.
- **Single source, dual emission:** one run writes the SCSS partial *and* `tokens.json`. There is no separate "export tokens" step to forget — and theme config values land in both outputs in the same run.
- **Metadata enforcement:** a token definition missing `description` or `ai_context` fails generation (surfaced through `obake lint`, §5.2), so incomplete metadata can never reach either output.

### 3.3 `tokens.json` — the AI-readable dictionary

Flattened (no nesting an LLM must traverse), one entry per token, every entry self-describing:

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

`points_at` makes the tier chain explicit in data — an agent (or the Figma sync, or the docs generator, or the Kitchen Sink) can walk `--comp-*` → `--sys-*` → `--ref-*` without parsing SCSS. `contrast_requirement` makes AA contrast mechanically checkable (PRD §7.5).

### 3.4 Token mapping tables

#### Color
| Raw value | `--ref-*` | `--sys-*` (light) | `--sys-*` (dark) |
|---|---|---|---|
| `#006879` | `palette-primary-40` | `color-primary` | `#55d6f3` |
| `#FFFFFF` | `palette-primary-100` | `color-on-primary` | `#003640` |
| `#abedff` | `palette-primary-90` | `color-primary-container` | `#004e5c` |
| `#ba1a1a` | `palette-error-40` | `color-error` | `#ffb4ab` |

#### Typography
| Source | Tier 1 | Tier 2 |
|---|---|---|
| Antonio (display) | `typeface-brand` | `typescale-display/headline/title-font` |
| Helvetica (body) | `typeface-plain` | `typescale-body/label-font` |
| 11–84px (perfect fourth 1.333) | `font-size-100…800` | `typescale-*-size` |

#### Spacing / Shape / Motion
| Source | Tier 1 | Tier 2 |
|---|---|---|
| 0–80px (8px grid) | `spacing-0…80` | `spacing-none…huge` |
| Radii 0/2/4/8/full | `shape-none…full` | `shape-none…full` |
| 250ms / 750ms | `duration-short/long` | `motion-duration-short/long` |

### 3.5 Deprecated: compile-time bridge

The `$cu-*` / `$su-*` / `$tu-*` bridge in `_sys-config.scss` is **deprecated**. All code must use `var(--sys-*)` / `var(--comp-*)`. Remaining usages are tracked per-component in the [roadmap](05-ROADMAP.md) and blocked in new code by lint rule `tokens/no-deprecated-bridge` (§5.2).

Deprecated `--sys-*` property renames:

| Old `--sys-*` | New `--sys-*` |
|---|---|
| `color-background` | `color-surface` |
| `color-text` | `color-on-surface` |
| `color-text-muted` | `color-on-surface-variant` |
| `color-border` | `color-outline-strong` |

### 3.6 Theme configuration layer (`_theme.config.scss`)

The **supported** compile-time surface — replacing what the deprecated bridge (§3.5) did badly — is a single, centralized SCSS config file that acts as an **override layer on top of the three-tier pipeline**. The full tier library and structure are retained under every theme; the config changes the *values* custom properties hold, never how components consume them.

**File:** `packages/variables/scss/_theme.config.scss` — flat `!default` Sass variables in three groups:

```scss
// ── 1 · Seeds — regenerate the --ref-* palette/scales via HCT ─────────
$theme-seed-primary:   #006879 !default;
$theme-seed-error:     #ba1a1a !default;
$theme-typeface-brand: "Antonio" !default;
$theme-typeface-plain: "Helvetica" !default;
$theme-scale-ratio:    1.333 !default;   // type scale (perfect fourth)
$theme-spacing-base:   8px !default;     // spacing grid

// ── 2 · System role overrides — re-emit specific --sys-* values ───────
$theme-sys-overrides:      () !default;  // e.g. (color-primary: #7c4dff)
$theme-sys-overrides-dark: () !default;  // per-mode override, optional

// ── 3 · Component overrides — re-emit specific --comp-* values ────────
$theme-comp-overrides: () !default;      // e.g. (button-radius: var(--sys-shape-full))
```

**Consumption paths (two, same semantics):**

1. **Sass-level:** `@use "pkg:@obake-ui/variables" as * with ($theme-seed-primary: #7c4dff);` — for consumers integrating at the SCSS layer.
2. **CLI-level:** `obake build --theme ./obake.theme.scss` — the consumer's config file contains only overrides of the variables above. Because the config format is deliberately *flat and declarative* (no logic, no nesting), `generate-tokens.mjs` parses it statically: the seed group feeds HCT regeneration of the `--ref-*` palette; the override maps are emitted as a custom-property redeclaration block **after** the base `:root` and `[data-theme="dark"]` declarations (`$theme-sys-overrides-dark` emits into the dark block).

**Pipeline interaction:** the config is an *input to the same single generation run* (§3.2). Themed values therefore land simultaneously in the compiled CSS, in `tokens.json` (so AI lookup, docs, and the Kitchen Sink reflect the theme), and — Phase 3 — in the Figma variable sync (custom themes map to additional Sys-collection modes, §7.3). There is no secondary "apply theme" step that could drift.

**Invariants:**

- Components consume **only** `var(--comp-*)` → `var(--sys-*)` — unchanged, enforced by `tokens/comp-points-sys`. No component ever references a `$theme-*` variable; this is **not** a return of the deprecated bridge.
- Override map keys must name existing `--sys-*` / `--comp-*` tokens: unknown keys fail the build via lint rule `theme/valid-keys` (§5.2), so a typo cannot silently no-op.
- Seed overrides never bypass HCT: a themed `--ref-*` palette preserves tonal relationships and the `contrast_requirement` checks stay meaningful.
- Runtime theming (redeclaring `--sys-*`/`--comp-*` custom properties, PRD §8.5) remains fully supported and orthogonal — the config is the build-time path for producing a complete distributable theme; runtime overrides are the zero-rebuild path.

## 4. Component Architecture & Manifest Pipeline

### 4.1 SUIT CSS structure

All components use **unprefixed PascalCase** SUIT CSS (namespace prefix deferred to v2, tracker OQ-5):

| Pattern | Syntax | Example |
|---|---|---|
| Block | `ComponentName` | `.Button` |
| Descendant | `ComponentName-descendantName` | `.Button-icon` |
| Modifier | `ComponentName--modifierName` | `.Button--filled` |
| State | `is-stateName` | `.is-disabled` |
| Utility | `u-utilityName` | `.u-textCenter` (utilities package only) |

File conventions: SCSS partials are `_ComponentName.scss` (PascalCase), Web Components are `obake-componentname.js` (kebab-case), both indexed from `packages/components/scss/index.scss` and `src/` respectively.

### 4.2 Manifest generation (`generate-manifest.mjs`)

`manifest.json` is the component registry — the machine-readable answer to "what components exist, what is their API, and what do they look like as HTML." It is **generated, never hand-edited**:

```mermaid
graph LR
    PARTIALS["SCSS partials<br/>_Button.scss …"]
    WCSRC["Web Component sources<br/>obake-button.js …"]
    PATTERNS["Static HTML patterns"]
    GEN["generate-manifest.mjs"]
    MAN["manifest.json"]

    PARTIALS -->|"parse selectors →<br/>blocks, descendants,<br/>modifiers, states"| GEN
    WCSRC -->|"parse attributes,<br/>events, tag names"| GEN
    PATTERNS --> GEN
    GEN --> MAN
```

Each manifest entry records:

```json
{
  "Button": {
    "scss": "scss/_Button.scss",
    "classes": {
      "block": "Button",
      "descendants": ["Button-icon", "Button-label"],
      "modifiers": ["Button--filled", "Button--outlined", "Button--text"],
      "states": ["is-disabled"]
    },
    "tokens": ["--comp-button-background", "--comp-button-color"],
    "webComponent": {
      "tag": "obake-button",
      "attributes": ["variant", "disabled"],
      "events": []
    },
    "pattern": "<button class=\"Button Button--filled\">…</button>",
    "status": "complete",
    "m3_reference": "https://m3.material.io/components/buttons"
  }
}
```

The manifest is consumed by five systems: the **docs generator** (per-component pages, §8), the **Kitchen Sink generator** (component panels, §8.4), the **Figma sync** (component/variant structure, §7), the **AI Skills** (generation vocabulary, §6), and **drift checks** (structural comparison, §9). One registry, five renderers — the same pattern as the token dictionary.

## 5. Enforcement: `obake lint`

Lint is the load-bearing wall of the architecture. The Figma sync, docs coverage, and AI generation guarantees are only trustworthy because compliance is machine-checked at build time. Lint failures **block merge** — intra-surface drift (PRD §12.1) is prevented, not monitored. Under the agent delivery model (§6.4), lint is equally the agents' *self-verification harness*: an agent runs `obake lint` locally before opening a PR, and rule-named violations are the feedback loop it iterates against.

### 5.1 CLI commands

| Command | Description |
|---|---|
| `obake build [--theme <file>]` | Compile all SCSS packages in dependency order + run token & manifest generation; `--theme` applies a theme config (§3.6) |
| `obake lint` | Validate SUIT naming, token usage, metadata, theme config keys, and parity (rules below) |
| `obake manifest` | Regenerate `manifest.json`; fails if output differs from committed file (freshness gate) |
| `obake prototype [--theme <file>]` | Generate the Kitchen Sink static prototype from current artifacts (§8.4); `--theme` renders a custom-theme preview |
| `obake figma-sync` | Push current artifacts to the Figma library (Phase 3; invoked by CI, §7.4) |

### 5.2 Lint rule set

| Rule | Checks | Example violation |
|---|---|---|
| `suit/block-name` | Component selectors are unprefixed PascalCase | `.button`, `.obk-Button` |
| `suit/descendant` | Descendants match `Block-descendantName` | `.Button__icon` (BEM) |
| `suit/modifier` | Modifiers match `Block--modifierName` | `.Button-filled` |
| `suit/state` | States match `is-stateName` and are never styled bare (only scoped: `.Button.is-disabled`) | `.is-disabled { }` at root |
| `suit/no-utilities-in-components` | Component partials define no `u-*` classes | `.u-hidden` in `_Dialog.scss` |
| `tokens/comp-points-sys` | Every `--comp-*` declaration resolves to a `var(--sys-*)` | `--comp-button-bg: #006879` |
| `tokens/no-raw-values` | Themeable properties (color, spacing, radius, type) consume `var(--comp-*)` or `var(--sys-*)` | `background: #fff` |
| `tokens/no-deprecated-bridge` | No `$cu-*` / `$su-*` / `$tu-*` usage | `color: $cu-text` |
| `tokens/no-scale-color` | Color states use `color-mix()`, not compile-time `scaleColor()` | `scaleColor($primary, 10%)` |
| `tokens/metadata-required` | Every token has `description` + `ai_context` | Token with empty description |
| `theme/valid-keys` | Theme config override keys name existing `--sys-*`/`--comp-*` tokens; seed variables are from the closed set (§3.6) | `(color-primry: #7c4dff)` typo key |
| `scss/no-import` | `@use` only, never `@import` | `@import "variables"` |
| `manifest/fresh` | Committed `manifest.json` matches regenerated output | Component added without manifest update |
| `wc/class-parity` | Web Component render output uses exactly the manifest-registered classes | Wrapper emitting `.Btn` |
| `docs/coverage` | Every manifest entry / token / utility / CLI command has a generated docs page, and the Kitchen Sink was regenerated in the current build (runs in docs build) | Merged component, no page; stale `kitchen-sink.html` |

**Implementation mechanics:** rules run over a `postcss-scss` AST of the *source* partials (not compiled output), so violation locations map to authored code. Selector rules (`suit/*`) walk rule nodes; declaration rules (`tokens/*`) walk declarations and resolve `var()` chains against the generated token list; `theme/valid-keys` statically parses the config file's flat variable set; `manifest/fresh` and `wc/class-parity` diff generated structures. Violations print one line each — `rule-name  path/to/_File.scss:line:col  message` — a format chosen to be equally parseable by CI annotations and by agents iterating on feedback. Exit codes: `0` clean, `1` violations found, `2` configuration/internal error. CI treats any non-zero exit as merge-blocking.

### 5.3 Where each gate runs

```mermaid
graph LR
    DEV["PR opened<br/>(agent or human author)"]
    LINT["obake lint<br/>(SUIT + tokens + theme + parity)"]
    BUILD["obake build<br/>(Sass compile + generators)"]
    DOCSGATE["docs build<br/>(coverage enforcement +<br/>Kitchen Sink freshness)"]
    MERGE["merge to main"]
    POST["post-merge pipeline<br/>(docs deploy + Figma sync, §7.4)"]

    DEV --> LINT --> BUILD --> DOCSGATE --> MERGE --> POST
```

An AI-authored PR passes through exactly the same gates as a human one. This symmetry is what makes the ≥95% first-pass AI accuracy metric (PRD §12.2) measurable: "accurate" is defined as "passes these gates with zero edits."

## 6. AI Integration & Automation

### 6.1 `@obake-ui/ai-skills`

Pre-packaged LLM context files (Markdown system prompts + references into the flat-file artifacts), loadable into Claude Code, GitHub Copilot, Gemini, or any assistant that supports project-level context:

| Skill | Function | Consumes |
|---|---|---|
| **Component Generation** | Assemble SUIT-compliant HTML/SCSS for a described component; compose up the section/template pattern layers for prototyping | `tokens.json`, `manifest.json`, SUIT rules |
| **Token Lookup** | Resolve a design intent ("hovered primary action background") to the correct token via `ai_context` fields | `tokens.json` |
| **Design QA** | Validate existing markup/styles against the dictionary and naming rules; explain violations | `tokens.json`, `manifest.json`, lint rule set |

Distribution beyond npm-packaged context files (hosted MCP server, registry entries) is tracked as OQ-1.

### 6.2 Zero-shot generation loop

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant LLM as AI assistant<br/>(+ Obake Skills)
    participant FS as Flat-file artifacts
    participant CLI as obake lint

    Dev->>LLM: "Create a user profile card"
    LLM->>FS: read tokens.json + manifest.json<br/>(valid tokens, existing components, patterns)
    LLM->>Dev: SUIT-compliant HTML/SCSS<br/>(only --comp-*/--sys-* tokens)
    Dev->>CLI: obake lint
    CLI-->>Dev: pass (first try = benchmark success)<br/>fail → violations fed back to LLM
    Dev->>Dev: merge → manifest picks up component →<br/>docs page + Kitchen Sink regenerate →<br/>Figma sync includes it
```

The loop is closed: the AI **reads** the artifacts as context, **writes** code the linter verifies, and the merged result **regenerates** the artifacts the next generation reads. AI assistants also author the `description`/`ai_context` metadata that `tokens/metadata-required` enforces — the machine documents the system it builds.

A fixed benchmark prompt suite (Phase 2, [roadmap](05-ROADMAP.md)) runs this loop per release to score first-pass lint rate against the ≥95% target.

### 6.3 Machine-readable distribution

- `tokens.json` and `manifest.json` ship **inside the npm packages** — agents consume them offline, no scraping.
- The docs site emits a generated **`llms.txt`** index pointing agents at every artifact and its purpose.
- `drift-report.json` is committed by CI, so an agent can answer "is Button in sync with Figma?" by reading a file.

### 6.4 Agent-driven delivery workflow (Epic 0)

The system is **delivered by AI coding agents**, with human domain leads (Code / Figma / Docs, per the [tracker](04-BACKLOG.md)) acting as accountable reviewers. Three tools cover distinct roles:

| Tool | Role in delivery | Context source |
|---|---|---|
| **Claude Code** | Primary implementation agent: executes tracker tasks end-to-end — SCSS/JS implementation, artifact regeneration, pre-flight `obake lint` + `obake build`, PR authoring | `CLAUDE.md` (repo-level agent instructions: conventions, build commands, refactor rules) |
| **Google Antigravity** | Agent-first IDE for work requiring **browser verification**: docs site rendering, Kitchen Sink visual checks (light/dark, theme configs), Figma plugin UI walkthroughs (Phase 3) | Same repo + managed browser |
| **GitHub Copilot / Speckit** | **Spec-driven decomposition**: Speckit converts epic acceptance criteria (drawn from PRD §7.3 DoD and §12.2 metrics) into executable task specs referencing exact PRD/TDD sections; Copilot provides in-editor completion and PR review annotations | Tracker tasks + this document suite |

**Workflow per tracker task:**

```mermaid
graph LR
    TASK["Tracker task<br/>+ acceptance criteria"]
    SPEC["Speckit spec<br/>(scoped, PRD/TDD-referenced)"]
    IMPL["Claude Code / Antigravity<br/>implementation"]
    PRE["Agent pre-flight:<br/>obake lint + obake build"]
    PR["PR"]
    GATES["Gate pipeline (§5.3)"]
    REVIEW["Human lead review"]
    MAIN["merge to main"]

    TASK --> SPEC --> IMPL --> PRE --> PR --> GATES --> REVIEW --> MAIN
```

Design consequences:

- **The gates are the agent harness.** Rule-named lint output (§5.2) is designed to be fed back to an agent verbatim; an agent iterates locally until pre-flight passes, so PRs arrive gate-clean and human review is judgment, not correction.
- **No agent-privileged paths.** Agents have no merge rights and no gate bypasses; the pipeline is identical for any author (§5.3). Any task can fall back to human implementation with zero process change.
- **Dogfooding is the point.** The delivery loop *is* the consumer loop (§6.2) run at production intensity — weaknesses in the artifacts, skills, or lint feedback surface as delivery friction long before an external team hits them.

## 7. Code-to-Figma Pipeline (Phase 3)

### 7.1 Plugin architecture

The **Obake Figma Plugin** is a deterministic renderer: flat files in, Figma library out. It holds no state of its own — re-running it against the same artifacts is idempotent.

```mermaid
graph TB
    subgraph INPUTS["Inputs (from repo/CI)"]
        TOK["tokens.json"]
        MAN["manifest.json"]
        CSS["compiled dist/*.css"]
    end

    subgraph PLUGIN["Obake Figma Plugin"]
        PARSE["1 · Parse<br/>artifact ingestion + validation"]
        TRANS["2 · Translate<br/>SUIT → Figma concept mapping"]
        GEND["3 · Generate<br/>draw frames, bind variables,<br/>configure Auto Layout"]
        VAL["4 · Validate<br/>binding check (no detached styles)"]
    end

    LIB["Figma team library<br/>(published components + variables)"]

    TOK --> PARSE
    MAN --> PARSE
    CSS --> PARSE
    PARSE --> TRANS --> GEND --> VAL -->|publish| LIB
```

### 7.2 SUIT → Figma translation model

| Code concept | Figma concept |
|---|---|
| `.ComponentName` (block) | Main (master) Component |
| `.ComponentName--modifier` set | Component Variants (variant property per modifier axis) |
| `.is-state` | Variant property `state` (e.g. `default / disabled`) |
| `.ComponentName-descendant` | Named child layer inside Auto Layout |
| Flexbox/Grid properties | Auto Layout (direction, gap, padding, sizing) |
| `--ref-*` tokens | Variable collection **Ref** (single mode) |
| `--sys-*` tokens | Variable collection **Sys** (modes: Light, Dark — §7.3) |
| `--comp-*` tokens | Variable collection **Comp**, each variable **aliasing** its Sys variable |
| `--sys-typescale-*` | Figma Text Styles |
| Elevation/shape tokens | Figma Effect / corner-radius variables |

The `points_at` field in `tokens.json` (§3.3) drives the alias graph directly — the plugin never re-derives tier relationships from CSS.

**Fidelity constraint:** Auto Layout cannot express every Flexbox/Grid behavior. v1 components are constrained to expressible layout patterns; unsupported properties are documented per component (PRD §13, fidelity risk), and the plugin logs any property it cannot translate rather than silently approximating.

### 7.3 Theming as Variable Modes

The CSS theming model translates one-to-one into Figma variable modes:

| CSS mechanism | Figma mechanism |
|---|---|
| `:root { --sys-color-primary: var(--ref-palette-primary-40) }` | **Sys** collection, mode **Light**: `sys/color/primary → ref/palette/primary-40` |
| `[data-theme="dark"] { --sys-color-primary: var(--ref-palette-primary-80) }` | **Sys** collection, mode **Dark**: same variable, different ref alias |
| Theme config custom theme (§3.6) | Additional mode(s) on the **Sys** collection, generated from the themed `tokens.json` |
| Components consume only `--comp-*` → `--sys-*` | Component fills/strokes bind only to Comp/Sys variables |

Because components never bind to Ref directly (enforced in CSS by `tokens/comp-points-sys` and in Figma by the plugin's validation pass), a designer switching a frame's mode from Light to Dark — or to a custom theme mode — re-themes every component instance with zero component edits: the exact behavior `[data-theme="dark"]` (or a theme config build) produces at runtime.

### 7.4 CI trigger & sync workflow (< 2-minute budget)

```mermaid
sequenceDiagram
    participant PR as PR merged to main
    participant CI as CI pipeline
    participant W as Figma sync worker
    participant API as Figma Plugin/REST API
    participant LIB as Team library

    PR->>CI: merge event
    CI->>CI: obake build (~30s)<br/>tokens.json + manifest.json + dist CSS
    CI->>CI: artifact delta vs last synced hash (~5s)<br/>(skip sync entirely if no artifact change)
    CI->>W: dispatch changed-entity list + artifacts
    W->>API: upsert variables (batch)
    W->>API: upsert changed components/variants only
    API->>LIB: publish library update (~60s)
    W->>CI: post-sync drift verify (Code ↔ Figma, §9)
    CI->>CI: commit drift-report.json + record synced hash
```

Design decisions that protect the 2-minute target:

- **Delta sync, not regeneration.** The worker diffs `manifest.json`/`tokens.json` against the hash recorded at last successful sync and touches only changed entities. (Full regeneration remains available as a manual recovery command; delta edge cases such as mass token renames are tracked as OQ-2.)
- **Variables before components**, so newly bound components never reference missing variables mid-sync.
- **Post-sync verification is part of the sync.** The drift check runs immediately after publish; a sync that "succeeded" but left variance alerts rather than silently passing.
- **Failure mode:** a failed sync never leaves the library half-updated — variable and component upserts are staged and published as one library version. Failed runs alert; the library stays on the previous version (stale-but-consistent beats partially-synced).

## 8. Documentation Architecture

### 8.1 Flat-file principle

The entire documentation system — sources, generated pages, and status data — is a flat file system of open formats. **No CMS, no database, no proprietary authoring tool.**

| Content | Format | Origin |
|---|---|---|
| Authored guides (getting started, architecture, contribution) | Markdown | Hand-written (the only hand-written layer, kept thin) |
| Token / component / utility / CLI references | Markdown | **Generated** by the docs pipeline |
| Kitchen Sink prototype | Self-contained static HTML (`kitchen-sink.html`) | **Generated** by `obake prototype` (§8.4) |
| Structured data | JSON / YAML | `tokens.json`, `manifest.json`, `drift-report.json`, page frontmatter |
| Agent index | `llms.txt` | Generated |

VitePress is a *renderer* of these files, not their home. The corpus is version-controlled, diffable in PRs, greppable, consumable by AI agents with plain file tools, and portable to any other static site generator unchanged. The Kitchen Sink is one step more independent: a single file that opens in a browser with no server at all.

### 8.2 Generation pipeline

```mermaid
graph LR
    subgraph SOURCES["Source artifacts"]
        MAN["manifest.json"]
        TOK["tokens.json"]
        USCSS["utilities SCSS"]
        CLIDEF["CLI command definitions"]
        SKILLS["ai-skills package"]
        DR["drift-report.json (Phase 3)"]
    end

    GEN["site/scripts/generate-pages.mjs<br/>(extended)"]
    PROTO["site/scripts/generate-prototype.mjs<br/>(obake prototype)"]
    MD["Generated Markdown pages<br/>(committed corpus)"]
    KSF["kitchen-sink.html"]
    GATE{"Coverage gate:<br/>every entry has a page +<br/>required metadata +<br/>prototype fresh?"}
    VP["VitePress build"]
    SITE["Docs site<br/>(+ llms.txt + Kitchen Sink)"]

    MAN --> GEN
    TOK --> GEN
    USCSS --> GEN
    CLIDEF --> GEN
    SKILLS --> GEN
    DR --> GEN
    MAN --> PROTO
    TOK --> PROTO
    USCSS --> PROTO
    GEN --> MD --> GATE
    PROTO --> KSF --> GATE
    GATE -->|pass| VP --> SITE
    GATE -->|fail| X["Build fails — merge blocked"]
```

- **Trigger:** docs (and the Kitchen Sink) rebuild and deploy on every merge to main — the same trigger as the Figma sync, so code, Figma, and docs update in one motion.
- **How VitePress consumes the manifest:** `generate-pages.mjs` runs as a pre-build step. It reads `manifest.json` and `tokens.json`, emits one Markdown file per entry with structured frontmatter (`title`, `category`, `status`, consumed tokens, and — Phase 3 — drift state), and injects each component's registered `pattern` HTML into a live-example container component so the rendered page shows the real markup styled by the real packaged CSS. `site/.vitepress/config.mjs` derives the sidebar from the same manifest at config-load time — navigation is generated from the registry, so it structurally cannot omit a page the coverage gate requires.
- **Coverage enforcement (`docs/coverage`):** the gate walks `manifest.json`, `tokens.json`, the utilities' emitted classes, and the CLI's registered commands, and fails the build if any entry lacks a generated page or its required metadata — or if `kitchen-sink.html` was not regenerated from the current artifacts (freshness hash). Missing *descriptions* are caught even earlier, at the artifact level (`tokens/metadata-required` in `obake lint`) — quality pressure stays on the source, not the docs.
- **Component pages** compose: live interactive example, static HTML pattern, SUIT class API, consumed `--comp-*` tokens (walked via `points_at`), Web Component attributes/events, refactor status, and (Phase 3) drift badge.

### 8.3 Dual-audience rendering

One corpus, four renderers:

```mermaid
graph TB
    CORPUS["Documentation corpus<br/>(flat files: generated Markdown +<br/>tokens.json · manifest.json · drift-report.json)"]
    VP["VitePress site<br/>→ developers"]
    KS["Kitchen Sink prototype<br/>→ everyone, at a glance"]
    FDOC["Obake Figma Docs Plugin<br/>→ designers, inside Figma"]
    AGENT["Direct artifact reads via llms.txt<br/>→ AI agents"]

    CORPUS --> VP
    CORPUS --> KS
    CORPUS --> FDOC
    CORPUS --> AGENT
```

- **VitePress site (developers):** full rendered site with live examples.
- **Kitchen Sink (all personas):** the single-page holistic view (§8.4), linked from the site nav and openable standalone.
- **Figma Docs Plugin (designers):** read-only renderer running inside Figma. On component selection it fetches that component's manifest entry + docs content and displays variants, states, usage guidance, and the Web Component API; a foundations view browses styles/variables with their `ai_context` descriptions; a drift badge shows the component's current sync state. It renders the *same* corpus — it is not a second source of truth and accepts no edits. (One plugin with two modes vs two plugins: OQ-7.)
- **AI agents:** consume the artifacts directly (shipped in the npm packages; indexed by `llms.txt`). No scraping, no API.

### 8.4 Kitchen Sink prototype (`obake prototype`)

A single, self-contained static page — `kitchen-sink.html` — rendering the **entire design system at once** to give a holistic sense of the system that per-page docs cannot: every variable, every style, every component, side by side, in both themes.

**Generation:** `site/scripts/generate-prototype.mjs`, exposed as `obake prototype`, runs after the package builds and composes the page purely from artifacts:

| Section | Source | Rendering |
|---|---|---|
| **Tokens** | `tokens.json` | All three tiers: color swatches (light + dark resolved values), type scale specimens, spacing/shape/motion scales, each labelled with its `css_property` and `points_at` chain |
| **Styles** | `@obake-ui/utilities` SCSS | Every `u-*` utility with a rendered example; base typography specimen |
| **Components** | `manifest.json` | Every registered `pattern`, grouped by category (§ PRD 7.2), expanded into its full modifier × state matrix |

**Mechanics:**

- The page inlines the three compiled stylesheets in the canonical load order (§2.4), so it is one file with zero external requests — it opens from disk, deploys as a static asset, and is linked from the docs site nav.
- A **light/dark toggle** flips `[data-theme]` on the page root — this is the designated verification surface for DoD item 5 (renders correctly in both themes).
- `obake prototype --theme ./obake.theme.scss` builds the page against a theme config (§3.6) — the standard way to **preview a custom theme** across the whole system before shipping it.
- **Completeness is structural:** because every section is generated from the same artifacts the gates enforce, a shipped token, utility, or manifest entry *cannot* be absent. The `docs/coverage` gate additionally asserts the committed page was regenerated from the current artifact hashes (freshness).

## 9. Drift Reporting Architecture

### 9.1 Two enforcement classes

Per PRD §12.1, drift splits into two classes with different mechanics:

- **Intra-surface drift** (within Code, Figma, or Docs) is **prevented** by build-time gates — `obake lint`, `manifest/fresh`, `docs/coverage` (including Kitchen Sink freshness), and the plugin's binding validation. It blocks merge and therefore cannot accumulate.
- **Inter-surface drift** (between Code, Figma, Docs) is **measured** by scheduled CI checks, because the surfaces update through independent mechanisms that can partially fail.

### 9.2 Inter-surface check pipeline

```mermaid
graph TB
    subgraph TRUTH["Current truth"]
        ART["tokens.json + manifest.json<br/>(from latest main build)"]
    end

    subgraph CHECKS["CI drift job (weekly + post-sync)"]
        CF["Code ↔ Figma<br/>Figma REST API: variables/components<br/>vs artifacts (values, variants, bindings)"]
        CD["Code ↔ Docs<br/>deployed site build metadata<br/>vs current artifact hashes"]
        FD["Figma ↔ Docs<br/>library version vs documented version<br/>(derived from CF + CD)"]
    end

    REPORT["drift-report.json<br/>(committed to repo)"]
    DASH["Docs site drift dashboard<br/>+ per-component badges"]
    FBADGE["Figma Docs Plugin<br/>drift badges"]
    ALERT["CI alert if any pair ≥ 5% variance"]

    ART --> CF
    ART --> CD
    CF --> FD
    CD --> FD
    CF --> REPORT
    CD --> REPORT
    FD --> REPORT
    REPORT --> DASH
    REPORT --> FBADGE
    REPORT --> ALERT
```

Check mechanics:

- **Code ↔ Figma:** pull the library's variables and component structure via the Figma REST API; compare variable values against `tokens.json` (resolved per mode against light/dark — and any custom-theme — values) and component/variant/binding structure against `manifest.json`. Variance = % of compared entities that mismatch.
- **Code ↔ Docs:** every docs deploy embeds the content hashes of the artifacts it was built from; the check compares those against the hashes of the current published packages, plus re-runs coverage against the live manifest.
- **Figma ↔ Docs:** derived — compares the library version last synced against the artifact version the docs were built from. It exists as its own reported pair because it is the pair designers actually experience ("does the doc describe the library I'm using?").

### 9.3 `drift-report.json` schema

```json
{
  "generated_at": "2026-07-01T06:00:00Z",
  "code_version": "1.3.0",
  "figma_library_version": "142",
  "docs_build_hash": "a8c18f9",
  "pairs": {
    "code-figma":  { "variance": 0.014, "target": 0.05, "status": "pass" },
    "code-docs":   { "variance": 0.0,   "target": 0.05, "status": "pass" },
    "figma-docs":  { "variance": 0.014, "target": 0.05, "status": "pass" }
  },
  "entities": {
    "Button": {
      "code-figma": "in-sync",
      "code-docs": "in-sync",
      "last_synced": "2026-06-30T14:12:03Z"
    },
    "Dialog": {
      "code-figma": "drifted",
      "detail": "variant 'Dialog--fullscreen' missing in Figma",
      "code-docs": "in-sync"
    }
  }
}
```

Per-pair summaries feed the dashboard's headline numbers; per-entity states feed the component-page badges (docs site) and the selection badge (Figma Docs Plugin). Because the report is a committed flat file, an AI agent answers "is Dialog in sync?" with a file read — consistent with §1's first-class-consumer rule.

### 9.4 Publication surfaces

| Surface | Rendering |
|---|---|
| Docs site **drift dashboard** | All three pair variances vs the 5% target, per-entity table, last-sync timestamps |
| Docs site **component pages** | Per-component drift badge |
| **Figma Docs Plugin** | Drift badge on the selected component + library-level status |
| **CI** | Alert on any pair ≥ 5% or any failed sync run |

## 10. Component Refactor Status

All components are being refactored to the canonical unprefixed SUIT CSS + `--comp-*` pattern (`_Button.scss` is the reference implementation). Live status is tracked in the [roadmap](05-ROADMAP.md); current snapshot:

| Component | Refactor Status | Current Naming | Tokens |
|---|---|---|---|
| Button | ✅ Complete | `.Button`, `.Button-icon`, `.Button--filled` | `--comp-button-*` → `--sys-*` |
| Divider | ⚠️ Tokens only | `.divider` (needs SUIT rename) | `var(--sys-*)` |
| Slider | ⚠️ Tokens only | `.splide__*` / `.slider__*` | `var(--sys-*)` |
| Checkbox | 🛠 Needs refactor | `.checkbox`, `.checkbox__input` | `$cu-*` (deprecated) |
| Dialog | 🛠 Needs refactor | `.modal`, `.modal__content` | `$cu-*` (deprecated) |
| Progress | 🛠 Needs refactor | `.progress-bar`, `.radial-progress` | `$cu-*` (deprecated) |
| Switch | 🛠 Needs refactor | `.toggle`, `.toggle__input` | `$cu-*` (deprecated) |
| Tabs | 🛠 Needs refactor | `.tabs`, `.tabs__header-item` | `$cu-*` (deprecated) |
| Tooltip | 🛠 Needs refactor | `.tooltip`, `.tooltip--text` | `$cu-*` (deprecated) |
| Avatar | 🛠 Needs refactor | `.avatar`, `.avatar--sm` | `$su-*` (deprecated) |
| Select, List, Icon, TextField | ⚠️ Partial | Various | Mixed |
| Chips, Elevation, FAB, Focus, IconButton, Menu, Radio, Ripple | 🆕 Scaffolded | TBD | TBD |

## 11. Material Web Reference

The v1 component vocabulary follows Material 3 **as a design/spec reference only — never a code dependency** (`@material/web` is not imported anywhere):

**Buttons** · **Checkbox** · **Chips** · **Dialog** · **Divider** · **Elevation** · **FAB** · **Focus Ring** · **Icon** · **Icon Buttons** · **Lists** · **Menus** · **Progress** · **Radio** · **Ripple** · **Select** · **Slider** · **Switch** · **Tabs** · **Text Fields**

**Custom extensions** (not in the M3 spec): Avatar, Tooltip.

---

## Changelog

- **2026-07-25** — Migrated from `technical-design.md` to the Zero Two One canonical name `03-TDD.md`; cross-doc links updated to canonical filenames. Content unchanged.
- **2026-07-02** — Refined to v2.1: aligned with PRD v0.5; AI integration and code-to-Figma pipeline sections expanded; open questions delegated to the tracker register.
