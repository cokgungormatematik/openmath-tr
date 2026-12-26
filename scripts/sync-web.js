#!/usr/bin/env node
/** Sync browser-safe core ES modules from src/ to docs/lib/ with zero build tools. */
import { mkdirSync, copyFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'src');
const outDir = path.join(root, 'docs', 'lib');

const files = ['index.js', 'math.js', 'topics.js', 'choices.js', 'formatters.js'];

mkdirSync(outDir, { recursive: true });
for (const file of files) {
  copyFileSync(path.join(srcDir, file), path.join(outDir, file));
}
console.log(`Synced ${files.length} modules to docs/lib/`);
