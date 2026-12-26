import test from 'node:test';
import assert from 'node:assert/strict';
import {
  topics,
  generateQuestion,
  generateWorksheet,
  checkAnswer,
  gradeWorksheet,
  seededRandom,
  parseRational
} from '../src/index.js';

test('multiple-choice questions produce 4 unique choices with exactly 1 correct answer', () => {
  const random = seededRandom(12345);
  for (const topic of topics) {
    for (const difficulty of [1, 2, 3]) {
      const q = generateQuestion({ topic, difficulty, language: 'tr', random, includeChoices: true });
      assert.equal(q.choices.length, 4);
      assert.deepEqual(
        q.choices.map((c) => c.label),
        ['A', 'B', 'C', 'D']
      );
      const correctItems = q.choices.filter((c) => c.isCorrect);
      assert.equal(correctItems.length, 1);
      assert.equal(q.correctChoice, correctItems[0].label);

      const uniqueNormalized = new Set(
        q.choices.map((c) => {
          const rat = parseRational(c.value);
          return rat ? `${rat.n}/${rat.d}` : c.value;
        })
      );
      assert.equal(uniqueNormalized.size, 4, `${topic}/${difficulty} produced duplicate choices`);
    }
  }
});

test('checkAnswer supports exact values, equivalent fractions, comma decimals, units, and choice letters', () => {
  const qFrac = {
    topic: 'fractions',
    label: 'Kesirler',
    answer: '1/2',
    choices: [
      { label: 'A', value: '1/3', isCorrect: false },
      { label: 'B', value: '1/2', isCorrect: true },
      { label: 'C', value: '2/3', isCorrect: false },
      { label: 'D', value: '3/4', isCorrect: false }
    ]
  };
  assert.equal(checkAnswer(qFrac, '1/2').correct, true);
  assert.equal(checkAnswer(qFrac, '2/4').correct, true);
  assert.equal(checkAnswer(qFrac, '0.5').correct, true);
  assert.equal(checkAnswer(qFrac, '0,5').correct, true);
  assert.equal(checkAnswer(qFrac, 'b').correct, true);
  assert.equal(checkAnswer(qFrac, 'A').correct, false);
  assert.equal(checkAnswer(qFrac, '').correct, false);

  const qGeom = { topic: 'geometry', label: 'Geometri', answer: '24' };
  assert.equal(checkAnswer(qGeom, '24 cm²').correct, true);
  assert.equal(checkAnswer(qGeom, '24 cm').correct, true);
});

test('gradeWorksheet calculates score, counts, and per-topic breakdown', () => {
  const qs = generateWorksheet({ grade: 8, count: 6, difficulty: 2, seed: 77, includeChoices: true });
  const answers = qs.map((q, idx) => {
    if (idx < 3) return q.correctChoice;
    if (idx === 3) return '';
    return '999999';
  });
  const grade = gradeWorksheet(qs, answers);
  assert.equal(grade.total, 6);
  assert.equal(grade.correct, 3);
  assert.equal(grade.unanswered, 1);
  assert.equal(grade.incorrect, 2);
  assert.equal(grade.score, 50);
  assert.ok(Object.keys(grade.byTopic).length >= 1);
  const summedTotal = Object.values(grade.byTopic).reduce((acc, item) => acc + item.total, 0);
  assert.equal(summedTotal, 6);
});
