import { defineConfig } from "vitepress";
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const manifestPath = path.resolve(__dirname, '../../../packages/components/manifest.json');
const manifestRaw = fs.readFileSync(manifestPath, 'utf8');
const manifest = JSON.parse(manifestRaw);

const componentItems = manifest.components.map(c => {
  const title = c.name.charAt(0).toUpperCase() + c.name.slice(1);
  return { text: title, link: `/components/${c.name}` };
});

export default defineConfig({
  title: "Obake UI",
  description: "Material Design 3 aligned design system — tokens, utilities, components.",
  vue: {
    template: {
      compilerOptions: {
        isCustomElement: (tag) => tag.includes('-')
      }
    }
  },
  themeConfig: {
    nav: [
      { text: "Home", link: "/" },
      { text: "Components", link: `/components/` },
      { text: "Architecture", link: "/architecture" },
    ],
    sidebar: [
      {
        text: "Overview",
        items: [
          { text: "Introduction", link: "/" },
          { text: "Architecture", link: "/architecture" },
        ],
      },
      {
        text: "Foundations",
        items: [
          { text: "Tokens", link: "/tokens" },
          { text: "Utilities", link: "/utilities" },
        ],
      },
      {
        text: "Components",
        items: [
          { text: "Catalog Overview", link: "/components/" },
          ...componentItems
        ],
      },
    ],
  },
});
