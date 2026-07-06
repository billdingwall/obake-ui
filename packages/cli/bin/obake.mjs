#!/usr/bin/env node
/**
 * Obake CLI — Design system toolchain.
 *
 * Commands:
 *   build     Compile SCSS packages and generate AI-readable tokens.json
 *   lint      Validate SUIT CSS naming conventions in component SCSS
 *   manifest  Regenerate the component manifest from SCSS source
 */
import { execSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '../../..');

const [,, command, ...args] = process.argv;

const commands = {
  build() {
    console.log('⛩  Building Obake UI...');
    execSync('npm run build', { cwd: root, stdio: 'inherit' });
    console.log('⛩  Generating AI-readable tokens...');
    execSync('npm run generate:tokens -w @obake-ui/variables', { cwd: root, stdio: 'inherit' });
    console.log('✅ Build complete.');
  },

  lint() {
    console.log('⛩  Linting SUIT CSS conventions...');
    // TODO: Implement SUIT CSS naming validation
    // - Scan component SCSS for class selectors
    // - Validate against pattern: .ComponentName, .ComponentName-descendant, .ComponentName--modifier, .is-state
    // - Report violations
    console.log('⚠️  SUIT CSS linter not yet implemented. Coming soon.');
  },

  manifest() {
    console.log('⛩  Regenerating component manifest...');
    execSync('npm run manifest -w @obake-ui/components', { cwd: root, stdio: 'inherit' });
    console.log('✅ Manifest regenerated.');
  },
};

if (!command || command === '--help' || command === '-h') {
  console.log(`
⛩  Obake CLI — Design system toolchain

Usage: obake <command>

Commands:
  build      Compile SCSS + generate tokens.json
  lint       Validate SUIT CSS naming in component SCSS
  manifest   Regenerate component manifest from SCSS

Options:
  -h, --help  Show this help message
`);
  process.exit(0);
}

if (commands[command]) {
  commands[command]();
} else {
  console.error(`Unknown command: ${command}`);
  console.error('Run "obake --help" for available commands.');
  process.exit(1);
}
