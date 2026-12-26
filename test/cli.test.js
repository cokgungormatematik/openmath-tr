import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const cliPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/cli.js');

function runCli(args) {
  return execFileSync(process.execPath, [cliPath, ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe']
  });
}

test('CLI prints usage, version, and topic list', () => {
  const help = runCli(['--help']);
  assert.match(help, /openmath-tr/);
  assert.match(help, /--format/);
  assert.match(help, /--choices/);

  const ver = runCli(['--version']).trim();
  assert.match(ver, /^\d+\.\d+\.\d+$/);

  const list = runCli(['--list-topics']);
  assert.match(list, /fractions/);
  assert.match(list, /roots/);
  assert.match(list, /triangles/);
  assert.match(list, /circles/);
});

test('CLI outputs deterministic JSON with choices', () => {
  const args = [
    '--topic',
    'fractions',
    '--difficulty',
    '2',
    '--count',
    '3',
    '--language',
    'en',
    '--seed',
    '42',
    '--choices',
    '--json'
  ];
  const first = JSON.parse(runCli(args));
  const second = JSON.parse(runCli(args));
  assert.equal(first.length, 3);
  assert.deepEqual(first, second);
  for (const item of first) {
    assert.equal(item.topic, 'fractions');
    assert.equal(item.choices.length, 4);
    assert.ok(['A', 'B', 'C', 'D'].includes(item.correctChoice));
  }
});

test('CLI renders Turkish/English text, markdown, and writes printable HTML with --out', () => {
  const trOut = runCli(['--grade', '6', '--count', '2', '--seed', '2357', '--language', 'tr']);
  assert.match(trOut, /Cevap Anahtarı/);

  const enOut = runCli(['--grade', '6', '--count', '2', '--seed', '2357', '--language', 'en', '--no-answers']);
  assert.doesNotMatch(enOut, /Answer Key/);

  const mdOut = runCli(['--grade', '7', '--count', '2', '--seed', '10', '--format', 'markdown']);
  assert.match(mdOut, /^# OpenMath TR/);

  const dir = mkdtempSync(path.join(tmpdir(), 'openmath-tr-'));
  try {
    const outFile = path.join(dir, 'sheet.html');
    runCli(['--grade', '8', '--count', '3', '--seed', '99', '--choices', '--format', 'html', '--out', outFile]);
    const html = readFileSync(outFile, 'utf8');
    assert.match(html, /<!DOCTYPE html>/);
    assert.match(html, /page-break/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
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
