/** Pedagogical multiple-choice distractors, answer checking, and worksheet grading. */
import { fraction, formatFraction, parseRational, shuffle } from './math.js';

const CHOICE_LABELS = ['A', 'B', 'C', 'D'];

function rationalKey(str) {
  const rat = parseRational(str);
  return rat ? `${rat.n}/${rat.d}` : str.trim();
}

function safeFractionStr(n, d) {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d) || d === 0) return null;
  return formatFraction(fraction(n, d));
}

/** Generate topic-specific plausible wrong answers (common student errors). */
function topicDistractors(question) {
  const { topic, answer, parameters: p = {} } = question;
  const candidates = [];
  const rat = parseRational(answer);
  const num = rat && rat.d === 1 ? rat.n : null;

  switch (topic) {
    case 'fractions': {
      // Common student mistakes: adding/subtracting denominators directly, forgetting reciprocal, off-by-one numerator
      if (p.op === '+') {
        candidates.push(safeFractionStr(p.a + p.c, p.b + p.d));
        candidates.push(safeFractionStr(p.a + p.c, Math.max(p.b, p.d)));
      } else if (p.op === '-') {
        candidates.push(safeFractionStr(Math.abs(p.a - p.c), Math.max(1, Math.abs(p.b - p.d))));
        candidates.push(safeFractionStr(p.a + p.c, p.b + p.d));
      } else if (p.op === '×') {
        candidates.push(safeFractionStr(p.a * p.d, p.b * p.c));
        candidates.push(safeFractionStr(p.a + p.c, p.b * p.d));
      } else if (p.op === '÷') {
        candidates.push(safeFractionStr(p.a * p.c, p.b * p.d));
        candidates.push(safeFractionStr(p.b * p.c, p.a * p.d));
      }
      if (rat) {
        candidates.push(safeFractionStr(rat.n + 1, rat.d));
        candidates.push(safeFractionStr(Math.max(1, rat.n - 1), rat.d));
        candidates.push(safeFractionStr(rat.n, rat.d + 1));
        candidates.push(safeFractionStr(rat.n + 2, rat.d));
      }
      break;
    }

    case 'ratio': {
      if (num !== null) {
        candidates.push(String(p.b * p.k));
        candidates.push(String(Math.abs(p.a - p.b) * p.k));
        candidates.push(String(p.a * (p.k + 1)));
        candidates.push(String(num + p.k));
      }
      break;
    }

    case 'percent': {
      const v = (p.n * p.p) / 100;
      candidates.push(String(v));
      candidates.push(String(p.n - v));
      candidates.push(String(p.n + v));
      candidates.push(String(Math.round(v * 2)));
      break;
    }

    case 'factors': {
      if (num !== null) {
        candidates.push(String(p.isGcd ? Math.min(p.a, p.b) : Math.max(p.a, p.b)));
        candidates.push(String(num * 2));
        if (num > 2) candidates.push(String(Math.floor(num / 2)));
        candidates.push(String(num + 2));
      }
      break;
    }

    case 'equations': {
      if (num !== null) {
        candidates.push(String(num + 1));
        candidates.push(String(Math.max(1, num - 1)));
        candidates.push(String(num + 2));
        candidates.push(String(p.a * num));
      }
      break;
    }

    case 'probability': {
      const total = p.a + p.b + (p.c || 0);
      candidates.push(safeFractionStr(p.b, total));
      candidates.push(safeFractionStr(p.a, Math.max(1, p.b)));
      candidates.push(safeFractionStr(p.a + 1, total));
      candidates.push(safeFractionStr(p.a, total + 1));
      break;
    }

    case 'exponents': {
      if (p.op === 'mul') {
        candidates.push(String(p.a ** (p.p * p.q)));
        candidates.push(String(p.a ** Math.max(1, p.p + p.q - 1)));
        candidates.push(String((p.a * 2) ** (p.p + p.q) > 1e9 ? (num || 0) * p.a : p.a ** (p.p + p.q + 1)));
      } else if (p.op === 'div') {
        candidates.push(String(p.a ** (p.p + p.q)));
        candidates.push(String(p.a ** Math.max(1, p.p - p.q + 1)));
        candidates.push(String(p.a ** Math.max(0, p.p - p.q - 1)));
      } else {
        candidates.push(String(p.a ** (p.p + p.q)));
        candidates.push(String(p.a ** (p.p * p.q - 1)));
        candidates.push(String(p.a ** (p.p * p.q + 1)));
      }
      break;
    }

    case 'geometry': {
      candidates.push(String(p.area ? 2 * (p.a + p.b) : p.a * p.b));
      candidates.push(String(p.a + p.b));
      candidates.push(String(p.area ? p.a * p.b + p.a : 2 * p.a + p.b));
      break;
    }

    case 'integers': {
      if (num !== null) {
        candidates.push(String(-num));
        if (p.op === 'mixed') {
          candidates.push(String((p.c + p.a) * p.b));
          candidates.push(String(p.c - p.a * p.b));
        } else {
          candidates.push(String(num + 2));
          candidates.push(String(num - 2));
        }
      }
      break;
    }

    case 'roots': {
      if (p.mode === 'single') {
        candidates.push(String(p.k + 1));
        candidates.push(String(Math.max(1, p.k - 1)));
        candidates.push(String(p.k * 2));
      } else if (p.mode === 'combine') {
        candidates.push(String(p.op === '+' ? Math.abs(p.a - p.b) : p.a + p.b));
        candidates.push(String(p.a * p.b));
        candidates.push(String((num || 0) + 2));
      } else {
        candidates.push(String(p.a * p.b));
        candidates.push(String(p.a + p.b + p.m));
        candidates.push(String(p.a * p.b * p.m + p.m));
      }
      break;
    }

    case 'algebra': {
      if (num !== null) {
        candidates.push(String(-num));
        candidates.push(String(num + p.a));
        candidates.push(String(num - p.b));
        candidates.push(String(num + 2 * p.b));
      }
      break;
    }

    case 'inequalities': {
      if (num !== null) {
        candidates.push(String(num + 1));
        candidates.push(String(num - 1));
        candidates.push(String(num + 2));
        candidates.push(String(num - 2));
      }
      break;
    }

    case 'triangles': {
      if (p.mode === 'angles') {
        candidates.push(String(p.angleA + p.angleB));
        candidates.push(String(Math.max(5, 90 - p.angleA)));
        candidates.push(String((num || 0) + 10));
        candidates.push(String(Math.max(5, (num || 0) - 10)));
      } else if (p.mode === 'area') {
        candidates.push(String(p.base * p.height));
        candidates.push(String(p.base + p.height));
        candidates.push(String((num || 0) + p.base));
      } else {
        candidates.push(String(p.a + p.b));
        candidates.push(String(Math.abs(p.b - p.a)));
        candidates.push(String((num || 0) + 2));
        candidates.push(String(Math.max(1, (num || 0) - 2)));
      }
      break;
    }

    case 'circles': {
      if (p.mode === 'circumference') {
        candidates.push(String(p.pi * p.radius * p.radius));
        candidates.push(String(p.pi * p.radius));
        candidates.push(String(2 * p.pi * (p.radius + 1)));
      } else if (p.mode === 'area') {
        candidates.push(String(2 * p.pi * p.radius));
        candidates.push(String(p.pi * p.radius));
        candidates.push(String(p.pi * (p.radius + 1) * (p.radius + 1)));
      } else {
        candidates.push(String(p.pi * p.diameter * p.diameter));
        candidates.push(String(p.pi * p.diameter));
        candidates.push(String(2 * p.pi * p.radius));
      }
      break;
    }
  }

  return candidates.filter((v) => typeof v === 'string' && v.length > 0 && v !== 'NaN' && v !== 'Infinity');
}

/**
 * Generate 4 unique, shuffled multiple-choice options (A, B, C, D) for a question.
 */
export function generateChoices(question, random = Math.random) {
  if (!question || typeof question.answer !== 'string') {
    throw new TypeError('Valid question object required');
  }
  const seen = new Set([rationalKey(question.answer)]);
  const distractors = [];

  for (const cand of topicDistractors(question)) {
    const key = rationalKey(cand);
    if (!seen.has(key)) {
      seen.add(key);
      distractors.push(cand);
    }
    if (distractors.length === 3) break;
  }

  // Fallback offsets guarantee 4 unique options even for edge parameters
  const rat = parseRational(question.answer);
  let delta = 1;
  while (distractors.length < 3) {
    const offsets = [delta, -delta];
    for (const off of offsets) {
      if (distractors.length >= 3) break;
      let cand;
      if (rat && rat.d > 1) {
        const nextN = rat.n + off;
        if (nextN <= 0 && rat.n > 0) continue;
        cand = safeFractionStr(nextN, rat.d);
      } else if (rat) {
        const nextN = rat.n + off;
        if (nextN < 0 && rat.n >= 0 && question.topic !== 'integers' && question.topic !== 'algebra' && question.topic !== 'inequalities') {
          continue;
        }
        cand = String(nextN);
      } else {
        cand = `${question.answer} (${delta})`;
      }
      if (cand) {
        const key = rationalKey(cand);
        if (!seen.has(key)) {
          seen.add(key);
          distractors.push(cand);
        }
      }
    }
    delta += 1;
  }

  const values = shuffle(random, [question.answer, ...distractors]);
  const choices = values.map((value, idx) => ({
    label: CHOICE_LABELS[idx],
    value,
    isCorrect: rationalKey(value) === rationalKey(question.answer)
  }));
  const correctChoice = choices.find((c) => c.isCorrect).label;

  return { choices, correctChoice };
}

/**
 * Verify a user answer against a generated question.
 * Supports choice letters ("A"–"D" when choices exist), equivalent fractions
 * ("2/4" === "1/2"), decimals ("0,5" or "0.5" === "1/2"), and unit suffixes.
 */
export function checkAnswer(question, userAnswer) {
  if (!question || typeof question.answer !== 'string') {
    throw new TypeError('Valid question object required');
  }
  const received = userAnswer === null || userAnswer === undefined ? '' : String(userAnswer).trim();
  const expected = question.answer;

  if (!received) {
    return { correct: false, expected, received: '', normalized: null };
  }

  // Check multiple-choice letter match if choices exist
  if (Array.isArray(question.choices) && /^[a-dA-D]$/.test(received)) {
    const letter = received.toUpperCase();
    const picked = question.choices.find((c) => c.label === letter);
    if (picked) {
      return {
        correct: picked.isCorrect,
        expected,
        received: letter,
        normalized: picked.value
      };
    }
  }

  const expectedRat = parseRational(expected);
  const receivedRat = parseRational(received);

  if (expectedRat && receivedRat) {
    const correct = expectedRat.n === receivedRat.n && expectedRat.d === receivedRat.d;
    return {
      correct,
      expected,
      received,
      normalized: formatFraction(receivedRat)
    };
  }

  const correct = received.toLowerCase() === expected.trim().toLowerCase();
  return { correct, expected, received, normalized: received };
}

/**
 * Grade an entire worksheet against an array (or index map) of user answers.
 */
export function gradeWorksheet(questions, userAnswers = []) {
  if (!Array.isArray(questions)) {
    throw new TypeError('questions must be an array');
  }
  let correct = 0;
  let incorrect = 0;
  let unanswered = 0;
  const byTopic = {};

  const results = questions.map((q, index) => {
    const raw = Array.isArray(userAnswers) ? userAnswers[index] : userAnswers?.[index];
    const check = checkAnswer(q, raw);
    const isBlank = check.received === '';

    if (isBlank) unanswered += 1;
    else if (check.correct) correct += 1;
    else incorrect += 1;

    if (!byTopic[q.topic]) {
      byTopic[q.topic] = { label: q.label, total: 0, correct: 0, accuracy: 0 };
    }
    byTopic[q.topic].total += 1;
    if (check.correct) byTopic[q.topic].correct += 1;

    return {
      index,
      topic: q.topic,
      label: q.label,
      ...check,
      unanswered: isBlank
    };
  });

  for (const entry of Object.values(byTopic)) {
    entry.accuracy = entry.total > 0 ? Math.round((entry.correct / entry.total) * 100) : 0;
  }

  const total = questions.length;
  const score = total > 0 ? Math.round((correct / total) * 100) : 0;

  return { total, correct, incorrect, unanswered, score, byTopic, results };
}
