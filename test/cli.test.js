import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const cliPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/cli.js');

function runCli(args) {
  return execFileSync(process.execPath, [cliPath, ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe']
  });
}

test('CLI prints usage with --help', () => {
  const out = runCli(['--help']);
  assert.match(out, /openmath-tr/);
  assert.match(out, /--grade/);
  assert.match(out, /--json/);
});

test('CLI outputs valid deterministic JSON', () => {
  const args = ['--topic', 'fractions', '--difficulty', '2', '--count', '3', '--language', 'en', '--seed', '42', '--json'];
  const first = JSON.parse(runCli(args));
  const second = JSON.parse(runCli(args));
  assert.equal(first.length, 3);
  assert.deepEqual(first, second);
  for (const item of first) {
    assert.equal(item.topic, 'fractions');
    assert.equal(item.difficulty, 2);
    assert.equal(item.language, 'en');
    assert.ok(typeof item.prompt === 'string' && item.prompt.length > 0);
    assert.ok(Array.isArray(item.steps) && item.steps.length > 0);
  }
});

test('CLI renders Turkish and English answer key headers', () => {
  const trOut = runCli(['--grade', '6', '--count', '2', '--seed', '2357', '--language', 'tr']);
  assert.match(trOut, /Cevap anahtarı/);

  const enOut = runCli(['--grade', '6', '--count', '2', '--seed', '2357', '--language', 'en']);
  assert.match(enOut, /Answer key/);
});

test('CLI exits with non-zero status on invalid arguments', () => {
  assert.throws(
    () => runCli(['--unknown', '1']),
    (err) => err.status === 1 && /Invalid argument/.test(err.stderr)
  );
  assert.throws(
    () => runCli(['--grade', '9']),
    (err) => err.status === 1 && /Grade must be 5–8/.test(err.stderr)
  );
});
