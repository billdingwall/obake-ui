

# Product Requirements Document: Obake-UI
**Document Status:** Draft
**Target Release:** v1.0
**Product/Technical Lead:** Design Systems Architecture
## 1. Executive Summary
Obake-UI is a flexible, modular, and deeply AI-integrated design system engineered to eliminate the traditional boundaries between design tools and front-end codebases. Built on a framework-agnostic foundation of SCSS and Web Components, Obake-UI’s core differentiator is its bi-directional synchronization: it acts as a structured HTML/CSS framework that actively generates and updates Figma components. By leveraging AI-readable token architectures, a dedicated CLI, and strict SUIT CSS naming conventions, Obake-UI establishes a single source of truth where design and code evolve simultaneously without friction.
## 2. Problem Statement
The most expensive friction point in modern product development is **"drift"**—the inevitable divergence between what exists in Figma and what lives in the codebase.
Currently, designers build components in Figma, and developers manually translate them into code. When updates occur on either end, the other system instantly becomes legacy. This manual translation is slow, prone to human error, and fundamentally scales poorly. Furthermore, as AI coding assistants become integral to development workflows, legacy design systems lack the explicit semantic structures necessary for LLMs to confidently generate compliant code.
## 3. Target Audience
This system is built for a dual-human, single-machine audience:
 * **UX/UI Designers:** Need a Figma environment that perfectly reflects production constraints and capabilities without manual maintenance.
 * **Front-End Developers:** Require a framework-agnostic (React, Vue, Vanilla) CSS architecture that is modular, predictable, and easy to consume.
 * **AI Agents & Coding Assistants:** LLMs require explicitly structured, highly semantic tokens and naming conventions to accurately auto-generate components, perform codebase refactors, and validate design QA.
## 4. Core Principles
 * **Code as the Source of Truth:** Code is what ships to the user. Therefore, structured HTML/CSS serves as the genesis point for Figma components, not the other way around.
 * **Framework Agnosticism:** The system relies on standard web technologies (SCSS, utility classes, Web Components) so any tech stack can consume it seamlessly.
 * **AI-Native Readability:** Tokens, classes, and component structures must be verbose, explicitly relational, and deeply documented inline so LLMs can map relationships without requiring human inference.
 * **Predictable Modularity:** Strict adherence to SUIT CSS ensures component isolation and prevents CSS specificity wars.
## 5. System Architecture
### 5.1 SCSS & Component Structure
Obake-UI utilizes a layered SCSS architecture, heavily relying on CSS variables (Custom Properties) mapped directly from our design tokens. Components are delivered as structured HTML and CSS, with Web Component wrappers provided for complex interactive elements.
### 5.2 SUIT CSS Integration
To ensure complete predictability for both human developers and AI assistants, Obake-UI strictly enforces **SUIT CSS** naming conventions. This methodology prevents style leakage and makes DOM relationships instantly clear.
| Pattern Type | SUIT CSS Syntax | Example | Description |
|---|---|---|---|
| **Component** | ComponentName | .Button | The root of the component. |
| **Descendant** | ComponentName-descendant | .Button-icon | A node nested inside the component. |
| **Modifier** | ComponentName--modifier | .Button--primary | A variant of the base component. |
| **State** | is-state | .is-active | A boolean state applied via JS. |
| **Utility** | u-utilityName | .u-marginNone | Low-level structural traits. |
### 5.3 AI-Readable Token Architecture
Traditional design tokens often use deep, abstract nesting that AI models struggle to contextualize. Obake-UI’s tokens are flattened, semantically rich, and injected with metadata specifically for LLM consumption.

```json
{
  "obake-color-background-button-primary-hover": {
    "value": "#0056b3",
    "type": "color",
    "description": "Background color for the primary action button during user hover state. Do not use for text.",
    "ai_context": {
      "element": "Button",
      "variant": "Primary",
      "interaction": "Hover",
      "contrast_requirement": "WCAG AA against #FFFFFF"
    }
  }
}

```
## 6. AI & Automation Workflows
Obake-UI provides a toolchain designed to automate the heavy lifting of component creation and synchronization.
 * **Obake CLI:** A command-line interface that compiles SCSS, validates SUIT CSS linting, packages the JSON token outputs and connects to Figma.
 * **AI "Skills" / Prompts:** Pre-packaged system prompts and context files designed to be loaded into AI workflows (e.g., Claude Code, GitHub Copilot, Gemini). These skills instruct the AI on exactly how to assemble new HTML/SCSS structures using Obake-UI tokens and SUIT CSS rules, ensuring zero-shot generation of perfectly compliant code.
 * **Component Generation Pipeline:** When a developer prompts an AI to "Create a user profile card," the AI leverages the Obake Skills to output SUIT-compliant HTML/CSS. The Obake CLI then parses this new structure to prepare it for Figma sync. Alternatively, a designer can create a basic component design in Figma andprompt the component generation pipeline fill out the details.
 * **Rapid prototyping with design system variables, utilities and components:** AI tools are becoming increasingly efficient at building prototypes, but lack context into someone’s brand or design system. The structured CSS of Obake-UI and Figma mapping gives llms the proper tooling to easily requirements, wireframes or polished designs to coded prototypes using the Obake-UI front end libraries.
## 7. Figma Integration Strategy
The mechanism for eliminating drift relies on our custom **Obake Figma Plugin**.
 1. **Parse:** The plugin ingests the structured HTML, compiled CSS variables, and the AI-readable JSON token dictionary directly from the codebase repository.
 2. **Translate:** It maps SUIT CSS structures to Figma concepts. .ComponentName becomes a Master Component. .ComponentName--modifier becomes a Component Variant. .ComponentName-descendant becomes nested Auto Layout layers.
 3. **Generate:** The plugin programmatically draws the frames, applies the linked token styles (colors, typography, spacing), and configures Figma Auto Layout to mirror the CSS Flexbox/Grid properties.
 4. **Sync:** When a developer pushes a CSS update to the main branch, the Figma plugin detects the delta and updates the corresponding Figma library automatically, ensuring designers are always working with production-reality constraints.
## 8. Success Metrics
| Metric | Target | Measurement Method |
|---|---|---|
| **Drift Reduction** | < 5% variance | Automated diffing between Figma API styles and Production CSS. |
| **AI Generation Accuracy** | 95% pass rate | Percentage of AI-generated components that pass SUIT CSS and Token linters on the first try. |
| **Time to Sync** | < 2 minutes | Time from merging a PR to the Figma library updating. |
| **Adoption Rate** | 100% of new features | Tracking the usage of .Obake prefixed namespaces in the main app repository. |
## 9. Future Roadmap
 * Phase 1: Architecture & Tokens
   Months 1-2
   Establish the AI-readable JSON token schema. Finalize the SUIT CSS linting rules and configure the foundational SCSS variable pipeline.
 * Phase 2: Core Web Components & AI Skills
   Months 3-4
   Build the base set of 15 primitive components (buttons, inputs, dialogs). Package the context files and test zero-shot component generation using local AI agents.
 * Phase 3: Code-to-Figma Pipeline
   Months 5-6
   Develop and release the Obake Figma Plugin. Establish the continuous integration (CI) workflow that pushes codebase changes directly into the Figma shared library.
 * Phase 4: Bi-Directional Sandbox
   Months 7+
   Explore experimental features allowing designers to make structural changes in a Figma sandbox that automatically open a Pull Request in the codebase for developer review.

