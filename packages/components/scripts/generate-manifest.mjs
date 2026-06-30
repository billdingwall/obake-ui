#!/usr/bin/env node
/**
 * Obake UI — component manifest generator.
 *
 * Scans packages/components/scss/_*.scss and writes manifest.json, the single
 * source of truth for the component catalog. Objective fields (blocks, variants,
 * token dependencies) are auto-derived from the SCSS; human fields (description,
 * status) are PRESERVED across re-runs by merging with the existing manifest.
 *
 * Usage:  npm run manifest -w @obake-ui/components
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const pkgRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const scssDir = join(pkgRoot, "scss");
const outFile = join(pkgRoot, "manifest.json");

// Partials that are not components.
const SKIP = new Set(["_mixins.scss", "_ss-pika.scss", "index.scss"]);

// Seed lifecycle status for first generation (curated thereafter in the JSON).
// Ready = fully custom-property driven (themes at runtime). Others default to
// "In Progress" (still resolve colors through the compile-time $cu-* bridge).
const READY = new Set([
  "button", "divider", "article", "experience-card", "experience-item",
  "list", "portfolio-item", "section", "slider", "icon", "grid",
]);

const kebab = (s) =>
  s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/_/g, "").toLowerCase();

// Load previous manifest to preserve human-authored fields.
const previous = existsSync(outFile)
  ? JSON.parse(readFileSync(outFile, "utf8"))
  : { components: [] };
const prevByName = new Map(previous.components.map((c) => [c.name, c]));

const files = readdirSync(scssDir)
  .filter((f) => f.startsWith("_") && f.endsWith(".scss") && !SKIP.has(f))
  .sort();

const components = files.map((file) => {
  const name = kebab(file.replace(/^_/, "").replace(/\.scss$/, ""));
  const src = readFileSync(join(scssDir, file), "utf8");

  // All class selectors: .block, .block__el, .block--mod, .block__el--mod
  const classRe = /\.([a-z][a-z0-9]*(?:__[a-z0-9-]+)?(?:--[a-z0-9-]+)?)/g;
  const blocks = new Set();
  const variants = new Set();
  for (const [, cls] of src.matchAll(classRe)) {
    const root = cls.split("__")[0].split("--")[0];
    if (root !== "is") blocks.add(root); // "is" comes from .is-* state classes
    const mod = cls.split("--")[1];
    if (mod) variants.add(mod);
  }

  // Token dependencies: var(--ref/--sys/--comp-*). Collapse comp tokens to a wildcard.
  const tokenRe = /var\(\s*(--(?:ref|sys|comp)-[a-z0-9-]+)/g;
  const tokens = new Set();
  for (const [, tok] of src.matchAll(tokenRe)) {
    tokens.add(tok.startsWith("--comp-") ? tok.replace(/^(--comp-[a-z0-9]+)-.*$/, "$1-*") : tok);
  }

  // Utility-class references (rare): .u-foo
  const utilRe = /\.(u-[a-z0-9-]+)/g;
  const utilities = new Set();
  for (const [, u] of src.matchAll(utilRe)) utilities.add(u);

  const prev = prevByName.get(name);
  return {
    name,
    description: prev?.description ?? `The ${name} component.`,
    status: prev?.status ?? (READY.has(name) ? "Ready" : "In Progress"),
    file: `scss/${file}`,
    blocks: [...blocks].sort(),
    variants: [...variants].sort(),
    dependencies: {
      variables: [...tokens].sort(),
      utilities: [...utilities].sort(),
    },
  };
});

const manifest = {
  $schema: "./manifest.schema.json",
  version: "1.0.0",
  generated: new Date().toISOString(),
  components,
};

writeFileSync(outFile, JSON.stringify(manifest, null, 2) + "\n");
console.log(`Wrote ${outFile} (${components.length} components)`);
