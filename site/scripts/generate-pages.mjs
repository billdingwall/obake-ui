import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { examples } from './examples-data.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const manifestPath = path.resolve(__dirname, '../../../packages/components/manifest.json');
const outDir = path.resolve(__dirname, '../components');

const manifestRaw = fs.readFileSync(manifestPath, 'utf8');
const manifest = JSON.parse(manifestRaw);

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

// Clear old components
const oldFiles = fs.readdirSync(outDir);
for (const file of oldFiles) {
  if (file.endsWith('.md')) {
    fs.unlinkSync(path.join(outDir, file));
  }
}

// Generate new component pages
let indexContent = `# Component Catalog\n\nOverview of all available components in Obake UI.\n\n<div class="catalog-grid">\n`;

for (const component of manifest.components) {
  const name = component.name; // e.g. "button"
  const title = name.charAt(0).toUpperCase() + name.slice(1);
  const desc = component.description || 'No description available.';
  
  let content = `# ${title}\n\n${desc}\n\n**Status:** ${component.status}\n\n`;

  const componentExamples = examples[name];
  let firstPreview = '';

  if (componentExamples && componentExamples.length > 0) {
    firstPreview = componentExamples[0].code;
    content += `## Examples\n\n`;
    for (const example of componentExamples) {
      content += `### ${example.title}\n\n`;
      // Live Preview wrapper
      content += `<div class="demo-preview">\n  ${example.code}\n</div>\n\n`;
      // Code snippet
      content += `\`\`\`html\n${example.code}\n\`\`\`\n\n`;
    }
  } else {
    content += `> [!NOTE]\n> Examples for this component are coming soon.\n\n`;
  }

  // Add to Catalog Index Grid
  indexContent += `<a href="/components/${name}" class="catalog-card">
<div class="catalog-card__preview">
${firstPreview}
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">${title}</h3>
<p class="catalog-card__desc">${desc}</p>
</div>
</a>\n`;

  fs.writeFileSync(path.join(outDir, `${name}.md`), content, 'utf8');
}

indexContent += `</div>\n`;
fs.writeFileSync(path.join(outDir, `index.md`), indexContent, 'utf8');

console.log(`Generated ${manifest.components.length} component pages and 1 catalog index.`);
