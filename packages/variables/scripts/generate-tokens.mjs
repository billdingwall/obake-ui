import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  themeFromSourceColor,
  argbFromHex,
  hexFromArgb,
} from '@material/material-color-utilities';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Obake UI Brand Source Colors
const BRAND_BLUE = '#28B1CC';
const BRAND_GREEN = '#29CC29';
const BRAND_PURPLE = '#9629CC';
const BRAND_ERROR = '#E26362';

// Custom blend colors if needed
const customColors = [
  { name: 'secondary', value: argbFromHex(BRAND_GREEN), blend: true },
  { name: 'tertiary', value: argbFromHex(BRAND_PURPLE), blend: true },
  { name: 'error', value: argbFromHex(BRAND_ERROR), blend: false },
];

const theme = themeFromSourceColor(argbFromHex(BRAND_BLUE), customColors);

function generateCssBlock(selector, dict) {
  let css = `${selector} {\n`;
  for (const [key, value] of Object.entries(dict)) {
    css += `  ${key}: ${value};\n`;
  }
  css += `}\n\n`;
  return css;
}

function kebabize(str) {
  return str.replace(/[A-Z]+(?![a-z])|[A-Z]/g, ($, ofs) => (ofs ? "-" : "") + $.toLowerCase());
}

function extractSystemTokens(scheme) {
  const tokens = {};
  const json = scheme.toJSON();
  for (const [key, value] of Object.entries(json)) {
    const cssKey = `--sys-color-${kebabize(key)}`;
    tokens[cssKey] = hexFromArgb(value);
  }
  return tokens;
}

function extractPalettes(theme) {
  const tokens = {};
  const palettes = theme.palettes;
  const tones = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 98, 99, 100];
  
  const paletteNames = ['primary', 'secondary', 'tertiary', 'neutral', 'neutralVariant', 'error'];
  
  for (const name of paletteNames) {
    const palette = palettes[name];
    for (const tone of tones) {
      tokens[`--ref-palette-${kebabize(name)}-${tone}`] = hexFromArgb(palette.tone(tone));
    }
  }
  return tokens;
}

function generateTokens() {
  const palettes = extractPalettes(theme);
  const lightTokens = extractSystemTokens(theme.schemes.light);
  const darkTokens = extractSystemTokens(theme.schemes.dark);

  let output = `// Auto-generated via scripts/generate-tokens.mjs\n`;
  output += `// Do not edit manually.\n\n`;
  
  output += `// 1. Reference Palettes (Tonal steps)\n`;
  output += generateCssBlock(':root', palettes);
  
  output += `// 2. System Colors (Light Theme)\n`;
  output += generateCssBlock(':root', lightTokens);
  
  output += `// 3. System Colors (Dark Theme)\n`;
  output += generateCssBlock('[data-theme="dark"]', darkTokens);

  const outputPath = path.resolve(__dirname, '../scss/_color-tokens-generated.scss');
  fs.writeFileSync(outputPath, output, 'utf8');
  console.log(`Generated tokens at ${outputPath}`);
}

generateTokens();
