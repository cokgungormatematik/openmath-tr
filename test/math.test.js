import test from 'node:test';
import assert from 'node:assert/strict';
import {
  gcd,
  lcm,
  fraction,
  formatFraction,
  parseRational,
  topics,
  topicLabel,
  generateQuestion,
  generateWorksheet,
  seededRandom,
  topicsForGrade
} from '../src/index.js';

test('exact arithmetic utilities', () => {
  assert.equal(gcd(-24, 18), 6);
  assert.equal(lcm(12, 18), 36);
  assert.equal(lcm(0, 0), 0);
  assert.deepEqual(fraction(6, -8), { n: -3, d: 4 });
  assert.equal(formatFraction(fraction(0, 6)), '0');
  assert.throws(() => fraction(1, 0));

  assert.deepEqual(parseRational('2/4'), { n: 1, d: 2 });
  assert.deepEqual(parseRational('0,5'), { n: 1, d: 2 });
  assert.deepEqual(parseRational('12 cm²'), { n: 12, d: 1 });
  assert.deepEqual(parseRational('−7'), { n: -7, d: 1 });
  assert.equal(parseRational('abc'), null);
});

test('seeded worksheets reproducible across grades and topics', () => {
  assert.deepEqual(generateWorksheet({ seed: 42 }), generateWorksheet({ seed: 42 }));
  assert.notDeepEqual(generateWorksheet({ seed: 42 }), generateWorksheet({ seed: 43 }));
  assert.equal(topics.length, 14);
  for (const t of topics) {
    assert.ok(topicLabel(t, 'tr').length > 0);
    assert.ok(topicLabel(t, 'en').length > 0);
  }
});

test('valid mathematical answers across all 14 topics, 3 levels, and 2 languages', () => {
  const random = seededRandom(80);
  for (const topic of topics) {
    for (const difficulty of [1, 2, 3]) {
      for (const language of ['tr', 'en']) {
        for (let i = 0; i < 60; i++) {
          const q = generateQuestion({ topic, difficulty, language, random });
          const p = q.parameters;
          const parts = q.answer.split('/').map(Number);
          const value = parts[0] / (parts[1] ?? 1);
          assert.ok(q.prompt.length > 5 && q.steps.length > 0 && Number.isFinite(value), `${topic}/${difficulty}: invalid shape`);

          switch (topic) {
            case 'fractions': {
              const expected =
                p.op === '+'
                  ? p.a / p.b + p.c / p.d
                  : p.op === '-'
                    ? p.a / p.b - p.c / p.d
                    : p.op === '×'
                      ? (p.a * p.c) / (p.b * p.d)
                      : (p.a * p.d) / (p.b * p.c);
              assert.ok(Math.abs(value - expected) < 1e-12);
              break;
            }
            case 'ratio': {
              const expected = p.askDiff ? Math.abs(p.a - p.b) * p.k : (p.a * p.total) / (p.a + p.b);
              assert.equal(value, expected);
              break;
            }
            case 'percent': {
              const v = (p.n * p.p) / 100;
              const expected = p.mode === 'discount' ? p.n - v : p.mode === 'increase' ? p.n + v : v;
              assert.equal(value, expected);
              break;
            }
            case 'factors':
              assert.equal(value, p.isGcd ? gcd(p.a, p.b) : lcm(p.a, p.b));
              break;
            case 'equations': {
              if (p.form === 'add') assert.equal(p.a * value + p.b, p.c);
              else if (p.form === 'sub') assert.equal(p.a * value - p.b, p.c);
              else assert.equal(p.a * (value + p.b), p.c);
              break;
            }
            case 'probability':
              assert.ok(Math.abs(value - p.a / (p.a + p.b + p.c)) < 1e-12);
              break;
            case 'exponents': {
              const expected =
                p.op === 'mul' ? p.a ** (p.p + p.q) : p.op === 'div' ? p.a ** (p.p - p.q) : p.a ** (p.p * p.q);
              assert.equal(value, expected);
              break;
            }
            case 'geometry':
              assert.equal(value, p.area ? p.a * p.b : 2 * (p.a + p.b));
              break;
            case 'integers': {
              const expected =
                p.op === '+'
                  ? p.a + p.b
                  : p.op === '-'
                    ? p.a - p.b
                    : p.op === '×'
                      ? p.a * p.b
                      : p.op === '÷'
                        ? p.a / p.b
                        : p.c + p.a * p.b;
              assert.equal(value, expected);
              break;
            }
            case 'roots': {
              const expected =
                p.mode === 'single'
                  ? Math.sqrt(p.sq)
                  : p.mode === 'combine'
                    ? p.op === '+'
                      ? p.a + p.b
                      : p.a - p.b
                    : Math.round(Math.sqrt(p.radA * p.radB));
              assert.equal(value, expected);
              break;
            }
            case 'algebra': {
              const expected =
                p.form === 'linear'
                  ? p.a * p.val + p.b
                  : p.form === 'linear-sub'
                    ? p.a * p.val - p.b
                    : p.val * p.val + p.a * p.val + p.b;
              assert.equal(value, expected);
              break;
            }
            case 'inequalities': {
              assert.ok(Number.isInteger(value));
              if (p.dir === '<') {
                assert.ok(p.a * value + p.b < p.c);
                assert.ok(p.a * (value + 1) + p.b >= p.c);
              } else {
                assert.ok(p.a * value - p.b >= p.c);
                assert.ok(p.a * (value - 1) - p.b < p.c);
              }
              break;
            }
            case 'triangles': {
              if (p.mode === 'angles') {
                assert.equal(p.angleA + p.angleB + value, 180);
                assert.ok(value > 0);
              } else if (p.mode === 'area') {
                assert.equal(value, (p.base * p.height) / 2);
              } else {
                assert.equal(p.a * p.a + p.b * p.b, value * value);
              }
              break;
            }
            case 'circles': {
              if (p.mode === 'circumference') assert.equal(value, 2 * p.pi * p.radius);
              else assert.equal(value, p.pi * p.radius * p.radius);
              break;
            }
          }
        }
      }
    }
  }
});

test('reject invalid inputs', () => {
  assert.throws(() => generateWorksheet({ count: 0 }));
  assert.throws(() => topicsForGrade(4));
  assert.throws(() => generateQuestion({ difficulty: 0 }));
  assert.throws(() => generateQuestion({ language: 'xx' }));
  assert.throws(() => generateQuestion({ random: () => 1 }));
});
