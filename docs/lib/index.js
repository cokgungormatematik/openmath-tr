/** OpenMath TR — dependency-free, reproducible math practice toolkit. */
import { gcd, lcm, fraction, formatFraction, int, seededRandom, parseRational } from './math.js';
import { strings, topics, topicsForGrade, topicLabel, buildTopicQuestion } from './topics.js';
import { generateChoices, checkAnswer, gradeWorksheet } from './choices.js';
import { formatWorksheet } from './formatters.js';

export {
  gcd,
  lcm,
  fraction,
  formatFraction,
  seededRandom,
  parseRational,
  topics,
  topicsForGrade,
  topicLabel,
  generateChoices,
  checkAnswer,
  gradeWorksheet,
  formatWorksheet
};

export function generateQuestion({
  topic = 'fractions',
  difficulty = 1,
  language = 'tr',
  random = Math.random,
  includeChoices = false
} = {}) {
  if (!topics.includes(topic)) throw new RangeError('Unknown topic');
  if (![1, 2, 3].includes(difficulty)) throw new RangeError('Difficulty must be 1–3');
  if (!Object.hasOwn(strings, language)) throw new RangeError('Language must be tr or en');
  if (typeof random !== 'function') throw new TypeError('random must be a function');

  const r = () => {
    const x = random();
    if (!Number.isFinite(x) || x < 0 || x >= 1) {
      throw new RangeError('random must return [0,1)');
    }
    return x;
  };

  const question = buildTopicQuestion({ topic, difficulty, language, r });
  if (includeChoices) {
    const { choices, correctChoice } = generateChoices(question, r);
    return { ...question, choices, correctChoice };
  }
  return question;
}

export function generateWorksheet({
  grade = 6,
  count = 10,
  difficulty = 1,
  language = 'tr',
  seed = 1,
  topic,
  includeChoices = false
} = {}) {
  if (!Number.isInteger(count) || count < 1 || count > 100) {
    throw new RangeError('Count must be 1–100');
  }
  const r = seededRandom(seed);
  const pool = topic ? [topic] : topicsForGrade(grade);
  return Array.from({ length: count }, () =>
    generateQuestion({
      topic: pool[int(r, 0, pool.length - 1)],
      difficulty,
      language,
      random: r,
      includeChoices
    })
  );
}
