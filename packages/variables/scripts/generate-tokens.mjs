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

// --------------------------------------------------------------------------
// AI-Readable JSON Token Dictionary
// --------------------------------------------------------------------------

/**
 * Map a sys-color CSS key to ai_context metadata.
 * Uses heuristics from the M3 color role naming convention.
 */
function inferAiContext(sysKey, value) {
  // Strip --sys-color- prefix → e.g. "primary", "on-primary", "primary-container"
  const role = sysKey.replace('--sys-color-', '');

  // Determine element (what the color is used on)
  let element = 'Global';
  let variant = 'Default';
  let interaction = 'Rest';
  let contrastRequirement = '';

  if (role.startsWith('on-')) {
    // "on-*" colors are foreground colors used on top of their paired surface
    const surface = role.replace('on-', '');
    element = 'Text / Icon';
    variant = surface.includes('container') ? 'Container foreground' : 'Surface foreground';
    contrastRequirement = `WCAG AA against ${surface}`;
  } else if (role.includes('container')) {
    element = 'Container';
    variant = role.includes('error') ? 'Error' : role.includes('tertiary') ? 'Tertiary' : role.includes('secondary') ? 'Secondary' : 'Primary';
    contrastRequirement = `WCAG AA for on-${role} text`;
  } else if (role === 'primary' || role === 'secondary' || role === 'tertiary' || role === 'error') {
    element = 'Interactive Surface';
    variant = role.charAt(0).toUpperCase() + role.slice(1);
    contrastRequirement = `WCAG AA against on-${role} (#FFFFFF or dark)`;
  } else if (role.includes('surface')) {
    element = 'Background';
    variant = role === 'surface' ? 'Default' : role.replace('surface-', '');
  } else if (role.includes('outline')) {
    element = 'Border';
    variant = role.includes('variant') ? 'Subtle' : 'Default';
  } else if (role.includes('inverse')) {
    element = 'Inverse';
    variant = role.replace('inverse-', '');
  } else if (role === 'shadow' || role === 'scrim') {
    element = 'Overlay';
    variant = role.charAt(0).toUpperCase() + role.slice(1);
  }

  return {
    element,
    variant,
    interaction,
    contrast_requirement: contrastRequirement,
  };
}

/**
 * Build the AI-readable flattened token dictionary for JSON output.
 * Includes reference palette tokens, system color tokens (light + dark),
 * and non-color system tokens from _css-tokens.scss.
 */
function buildAiTokenDictionary(palettes, lightTokens, darkTokens) {
  const dict = {};

  // Reference palette tokens
  for (const [key, value] of Object.entries(palettes)) {
    const flatKey = `obake-${key.replace(/^--/, '')}`;
    const parts = key.replace('--ref-palette-', '').split('-');
    const paletteName = parts.slice(0, -1).join('-');
    const tone = parts[parts.length - 1];

    dict[flatKey] = {
      value,
      type: 'color',
      description: `Reference palette tone ${tone} for ${paletteName}. Theme-agnostic raw value.`,
      ai_context: {
        element: 'Palette',
        variant: paletteName,
        interaction: 'Rest',
        contrast_requirement: '',
      },
    };
  }

  // System color tokens (light theme is primary, dark for reference)
  for (const [key, value] of Object.entries(lightTokens)) {
    const flatKey = `obake-${key.replace(/^--/, '')}`;
    const darkValue = darkTokens[key] || value;

    dict[flatKey] = {
      value,
      type: 'color',
      description: `System color role: ${key.replace('--sys-color-', '')}. Light theme value.`,
      dark_value: darkValue,
      ai_context: inferAiContext(key, value),
    };
  }

  // Non-color system tokens (spacing, typography, shape, motion, state, border)
  const nonColorTokens = {
    // Typography
    'obake-sys-typescale-display-font':    { value: "'Antonio', Helvetica, sans-serif", type: 'fontFamily', description: 'Display typescale font family. Used for hero and display text.' },
    'obake-sys-typescale-display-size':    { value: '84px', type: 'fontSize', description: 'Display typescale font size (largest in scale).' },
    'obake-sys-typescale-headline-font':   { value: "'Antonio', Helvetica, sans-serif", type: 'fontFamily', description: 'Headline typescale font family.' },
    'obake-sys-typescale-headline-size':   { value: '47px', type: 'fontSize', description: 'Headline typescale font size.' },
    'obake-sys-typescale-title-font':      { value: "'Antonio', Helvetica, sans-serif", type: 'fontFamily', description: 'Title typescale font family.' },
    'obake-sys-typescale-title-size':      { value: '27px', type: 'fontSize', description: 'Title typescale font size.' },
    'obake-sys-typescale-body-font':       { value: 'Helvetica, Arial, sans-serif', type: 'fontFamily', description: 'Body typescale font family. Used for paragraphs and general text.' },
    'obake-sys-typescale-body-size':       { value: '20px', type: 'fontSize', description: 'Body typescale base font size.' },
    'obake-sys-typescale-label-font':      { value: 'Helvetica, Arial, sans-serif', type: 'fontFamily', description: 'Label typescale font family. Used for UI labels and buttons.' },
    'obake-sys-typescale-label-size':      { value: '15px', type: 'fontSize', description: 'Label typescale font size.' },

    // Spacing
    'obake-sys-spacing-none':    { value: '0px', type: 'spacing', description: 'Zero spacing.' },
    'obake-sys-spacing-xsmall':  { value: '4px', type: 'spacing', description: 'Extra-small spacing (half grid unit).' },
    'obake-sys-spacing-small':   { value: '8px', type: 'spacing', description: 'Small spacing (1 grid unit).' },
    'obake-sys-spacing-medium':  { value: '16px', type: 'spacing', description: 'Medium spacing (2 grid units). Default content gap.' },
    'obake-sys-spacing-large':   { value: '24px', type: 'spacing', description: 'Large spacing (3 grid units). Section padding.' },
    'obake-sys-spacing-xlarge':  { value: '32px', type: 'spacing', description: 'Extra-large spacing (4 grid units).' },
    'obake-sys-spacing-xxlarge': { value: '64px', type: 'spacing', description: 'Double extra-large spacing. Major section gaps.' },
    'obake-sys-spacing-huge':    { value: '80px', type: 'spacing', description: 'Largest spacing value. Page-level margins.' },

    // Shape
    'obake-sys-shape-none':   { value: '0px', type: 'borderRadius', description: 'No border radius. Square corners.' },
    'obake-sys-shape-small':  { value: '2px', type: 'borderRadius', description: 'Small border radius. Subtle rounding.' },
    'obake-sys-shape-medium': { value: '4px', type: 'borderRadius', description: 'Medium border radius. Default for cards and containers.' },
    'obake-sys-shape-large':  { value: '8px', type: 'borderRadius', description: 'Large border radius. Buttons and interactive elements.' },
    'obake-sys-shape-full':   { value: '9999px', type: 'borderRadius', description: 'Fully rounded (pill shape). Chips and badges.' },

    // Motion
    'obake-sys-motion-duration-short': { value: '250ms', type: 'duration', description: 'Short animation duration. Hover and micro-interactions.' },
    'obake-sys-motion-duration-long':  { value: '750ms', type: 'duration', description: 'Long animation duration. Page transitions and reveals.' },
    'obake-sys-motion-easing':         { value: 'ease-in-out', type: 'cubicBezier', description: 'Standard easing curve for all transitions.' },

    // State layer opacities
    'obake-sys-state-hover-opacity':    { value: '0.08', type: 'opacity', description: 'State layer opacity for hover interactions.' },
    'obake-sys-state-focus-opacity':    { value: '0.12', type: 'opacity', description: 'State layer opacity for focus state.' },
    'obake-sys-state-pressed-opacity':  { value: '0.16', type: 'opacity', description: 'State layer opacity for pressed/active state.' },
    'obake-sys-state-disabled-opacity': { value: '0.40', type: 'opacity', description: 'Opacity for disabled elements.' },
  };

  for (const [key, token] of Object.entries(nonColorTokens)) {
    dict[key] = {
      ...token,
      ai_context: {
        element: 'Global',
        variant: 'Default',
        interaction: 'Rest',
        contrast_requirement: '',
      },
    };
  }

  return dict;
}

// --------------------------------------------------------------------------
// Main
// --------------------------------------------------------------------------

function generateTokens() {
  const palettes = extractPalettes(theme);
  const lightTokens = extractSystemTokens(theme.schemes.light);
  const darkTokens = extractSystemTokens(theme.schemes.dark);

  // 1. SCSS output (existing behavior)
  let output = `// Auto-generated via scripts/generate-tokens.mjs\n`;
  output += `// Do not edit manually.\n\n`;
  
  output += `// 1. Reference Palettes (Tonal steps)\n`;
  output += generateCssBlock(':root', palettes);
  
  output += `// 2. System Colors (Light Theme)\n`;
  output += generateCssBlock(':root', lightTokens);
  
  output += `// 3. System Colors (Dark Theme)\n`;
  output += generateCssBlock('[data-theme="dark"]', darkTokens);

  const scssPath = path.resolve(__dirname, '../scss/_color-tokens-generated.scss');
  fs.writeFileSync(scssPath, output, 'utf8');
  console.log(`Generated SCSS tokens at ${scssPath}`);

  // 2. AI-readable JSON output (new)
  const aiDict = buildAiTokenDictionary(palettes, lightTokens, darkTokens);

  const distDir = path.resolve(__dirname, '../dist');
  if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
  }

  const jsonPath = path.resolve(distDir, 'tokens.json');
  fs.writeFileSync(jsonPath, JSON.stringify(aiDict, null, 2) + '\n', 'utf8');
  console.log(`Generated AI-readable tokens at ${jsonPath} (${Object.keys(aiDict).length} tokens)`);
}

generateTokens();
