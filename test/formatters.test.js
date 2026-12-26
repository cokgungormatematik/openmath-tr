import test from 'node:test';
import assert from 'node:assert/strict';
import { generateWorksheet, formatWorksheet } from '../src/index.js';

test('formatWorksheet supports text, markdown, html, and json formats', () => {
  const qs = generateWorksheet({ grade: 6, count: 3, difficulty: 2, seed: 42, includeChoices: true });

  const md = formatWorksheet(qs, { format: 'markdown', meta: { grade: 6, difficulty: 2, seed: 42 } });
  assert.match(md, /^# OpenMath TR/);
  assert.match(md, /## Cevap Anahtarı/);
  assert.match(md, /\*\*A\)\*\*/);

  const studentMd = formatWorksheet(qs, { format: 'md', includeAnswers: false });
  assert.doesNotMatch(studentMd, /Cevap Anahtarı/);

  const html = formatWorksheet(qs, {
    format: 'html',
    title: '6. Sınıf <Test> & "Quiz"',
    separateAnswerKey: true,
    meta: { grade: 6, difficulty: 2, seed: 42 }
  });
  assert.match(html, /<!DOCTYPE html>/);
  assert.match(html, /@media print/);
  assert.match(html, /class="answer-key page-break"/);
  assert.match(html, /6\. Sınıf &lt;Test&gt; &amp; &quot;Quiz&quot;/);

  const studentJson = JSON.parse(formatWorksheet(qs, { format: 'json', includeAnswers: false }));
  assert.equal(studentJson.length, 3);
  assert.equal(studentJson[0].answer, undefined);
  assert.equal(studentJson[0].choices[0].isCorrect, undefined);
});

test('formatWorksheet rejects unknown formats', () => {
  const qs = generateWorksheet({ count: 1, seed: 1 });
  assert.throws(() => formatWorksheet(qs, { format: 'docx' }));
});
