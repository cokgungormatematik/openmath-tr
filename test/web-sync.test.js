import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const syncedFiles = ['index.js', 'math.js', 'topics.js', 'choices.js', 'formatters.js'];

test('docs/lib modules stay in sync with src/', () => {
  for (const file of syncedFiles) {
    const src = readFileSync(path.join(root, 'src', file), 'utf8');
    const web = readFileSync(path.join(root, 'docs', 'lib', file), 'utf8');
    assert.equal(web, src, `docs/lib/${file} is out of sync with src/${file}; run npm run build:web`);
  }
});
