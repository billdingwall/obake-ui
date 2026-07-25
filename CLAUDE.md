# AI Assistant Instructions

## Context
- The project is in **Phase 1: MVP Build (One)** — recorded as `phase: mvp` in `.zero-two-one.json` and confirmed by `npx 021 status`.
- The key docs in `requirements/` are living documents. They keep evolving through the refinement loop while the MVP is built; they are not frozen at a Planning sign-off.

## AI Instructions
- Always rely on your internal memory first to understand the current phase and state of the project. Verify with `npx 021 status`. When a `.zero-two-one.json` manifest is present at the repo root, read it to learn the lifecycle phase and tool stack instead of inferring from directory contents.
- Framework installs and re-runs follow `workflow/specific-workflows/init-and-migration.md`: user-owned files are never overwritten (create-if-missing); recommend `npx zero-two-one-init --dry-run` before running init on a working project.
- Respect the dual workflow: project-level changes happen via the refinement loop in `requirements/`, while feature-level implementation uses the Spec Kit workflow.
- Before implementing a feature, run `npx 021 spec context` and load `.ai/context/NNN-feature-name.md`. Do not write implementation code unless the spec status is `Approved` or `Ready for Dev`.
- After generating code, run `npx 021 spec verify` and follow `skills/verify-spec-compliance.md` before marking work complete.
- Do not assume domain specifics; adapt to the project as it is defined in the key documents.

<!-- 021:local:start -->
## Obake UI — Project Conventions

Everything below this marker is Obake UI's own guidance and takes precedence over the generic instructions above where the two differ. It is preserved verbatim across framework re-renders and `zero-two-one-init --upgrade`.

### Project Context
Obake UI is an **AI-integrated, framework-agnostic design system** with bi-directional Figma synchronization. It is distributed as npm packages from a monorepo:

| Package | Purpose |
|---|---|
| `@obake-ui/variables` | Design tokens (3-tier CSS custom properties + AI-readable JSON), themes, fonts, Sass API |
| `@obake-ui/utilities` | Utility classes (`u-*` prefix), CSS reset, base typography |
| `@obake-ui/components` | Component CSS (SUIT CSS) + Web Component wrappers |
| `@obake-ui/cli` | CLI toolchain: build, lint, manifest, Figma sync |
| `@obake-ui/ai-skills` | Pre-packaged LLM context prompts for component generation |

Web Components are a current deliverable. The Figma Plugin is Phase 3 (months 5-6).

### Build Commands

```sh
npm install                              # link workspaces
npm run build                            # build all (variables → utilities → components)
npm run build -w @obake-ui/<pkg>         # build one package
npm run manifest -w @obake-ui/components # regenerate component manifest
npm run generate:tokens -w @obake-ui/variables  # generate SCSS + tokens.json
npm run docs:dev                         # run VitePress locally
obake build                              # CLI: build + generate tokens
obake lint                               # CLI: validate SUIT CSS
obake manifest                           # CLI: regenerate manifest
```

Build order matters: variables must build before utilities and components.

### Coding Conventions

#### SCSS Rules
- **Always** `@use`, never `@import`.
- Partials start with `@use "pkg:@obake-ui/variables" as *;`.
- Compile with Dart Sass using `--pkg-importer=node`.

#### Component CSS — SUIT CSS (unprefixed)
All components use **unprefixed PascalCase** SUIT CSS. A namespace prefix strategy is deferred to v2.

```scss
@use "pkg:@obake-ui/variables" as *;

.ComponentName {
  --comp-componentname-property: var(--sys-*);
  background: var(--comp-componentname-property);
}

.ComponentName-descendant { }
.ComponentName--modifier { }
```

**Naming rules:**
- Block: `.ComponentName` (PascalCase, no prefix)
- Descendant: `.ComponentName-descendantName`
- Modifier: `.ComponentName--modifierName`
- State: `.is-stateName` (e.g., `.is-active`, `.is-disabled`)
- Utility: `.u-utilityName` (e.g., `.u-textCenter`)

#### Token Usage
- Use `var(--sys-*)` and `var(--comp-*)` custom properties. These are runtime-themeable.
- **Do not** use the compile-time bridge (`$cu-*`, `$su-*`, `$tu-*`). Convert any remaining usages to `var(--sys-*)`.
- Color states: Use `color-mix(in srgb, var(--sys-...), black N%)` instead of `scaleColor()`.

#### Token Tiers (CSS)
1. `--ref-*` — raw palette/scales (theme-agnostic)
2. `--sys-*` — semantic roles (light/dark aware) — **always point at `--ref-*`**
3. `--comp-*` — component-scoped — **always point at `--sys-*`**

#### AI-Readable Token Dictionary (JSON)
The `generate-tokens.mjs` script produces `tokens.json` alongside the SCSS output. Every token includes `value`, `type`, `description`, and `ai_context` metadata for LLM consumption.

#### Web Components
- Vanilla Custom Elements (no Lit dependency)
- Light DOM rendering (no Shadow DOM)
- Tag name: `obake-componentname` (lowercase kebab-case)
- Class: `export class ComponentName extends HTMLElement`
- Must apply the same SUIT CSS classes as the static HTML pattern

### Components Requiring Refactor
Some components (Checkbox, Dialog, Progress, Switch, Tabs, Tooltip, Avatar) have not yet been refactored to the SUIT CSS + `--comp-*` standard.

When working on these components, **refactor them** to the canonical pattern. Use `_Button.scss` as the reference implementation.

### File Naming
- Component SCSS partials: `_ComponentName.scss` (PascalCase)
- Web Component JS: `obake-componentname.js` (kebab-case)
- They are `@use`d from `packages/components/scss/index.scss`

### What NOT to Do
- Do not add `@import` statements anywhere.
- Do not create utility classes inside component SCSS files.
- Do not add runtime CSS dependencies. The styling layer is CSS-only.
- Do not reference `@material/web` as a code dependency. It is a spec reference only.
- Do not add an `Obake` prefix to class names. Unprefixed PascalCase is the v1 convention.
<!-- 021:local:end -->
