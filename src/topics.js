/** Topic registry, localized labels, grade pools, and 14 bilingual math generators. */
import { gcd, lcm, fraction, formatFraction, int } from './math.js';

export const strings = {
  tr: {
    fractions: 'Kesirler',
    ratio: 'Oran',
    percent: 'Yüzdeler',
    factors: 'Çarpanlar ve katlar',
    equations: 'Denklemler',
    probability: 'Olasılık',
    exponents: 'Üslü sayılar',
    geometry: 'Geometri',
    integers: 'Tam sayılar',
    roots: 'Kareköklü sayılar',
    algebra: 'Cebirsel ifadeler',
    inequalities: 'Eşitsizlikler',
    triangles: 'Üçgenler',
    circles: 'Çember ve daire',
    gcd: 'EBOB',
    lcm: 'EKOK'
  },
  en: {
    fractions: 'Fractions',
    ratio: 'Ratios',
    percent: 'Percentages',
    factors: 'Factors and multiples',
    equations: 'Equations',
    probability: 'Probability',
    exponents: 'Exponents',
    geometry: 'Geometry',
    integers: 'Integers',
    roots: 'Square roots',
    algebra: 'Algebraic expressions',
    inequalities: 'Inequalities',
    triangles: 'Triangles',
    circles: 'Circles',
    gcd: 'GCD',
    lcm: 'LCM'
  }
};

export const topics = Object.freeze([
  'fractions',
  'ratio',
  'percent',
  'factors',
  'equations',
  'probability',
  'exponents',
  'geometry',
  'integers',
  'roots',
  'algebra',
  'inequalities',
  'triangles',
  'circles'
]);

const gradeTopics = {
  5: ['fractions', 'factors', 'geometry', 'triangles'],
  6: ['fractions', 'ratio', 'percent', 'factors', 'integers', 'algebra', 'geometry', 'circles'],
  7: ['fractions', 'ratio', 'percent', 'integers', 'equations', 'algebra', 'geometry', 'triangles', 'circles'],
  8: ['factors', 'equations', 'inequalities', 'probability', 'exponents', 'roots', 'algebra', 'triangles', 'geometry', 'ratio']
};

const PYTHAGOREAN_TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17]
];

/** Suggested practice grouping, not an official curriculum mapping. */
export function topicsForGrade(grade) {
  if (!Object.hasOwn(gradeTopics, grade)) {
    throw new RangeError('Grade must be 5–8');
  }
  return [...gradeTopics[grade]];
}

export function topicLabel(topic, language = 'tr') {
  if (!topics.includes(topic)) throw new RangeError('Unknown topic');
  if (!Object.hasOwn(strings, language)) throw new RangeError('Language must be tr or en');
  return strings[language][topic];
}

function fmtSigned(n) {
  return n < 0 ? `(${n})` : String(n);
}

export function buildTopicQuestion({ topic, difficulty, language, r }) {
  const tr = language === 'tr';
  const t = (trText, enText) => (tr ? trText : enText);
  const pick = (a, b) => int(r, a, b);

  let prompt;
  let answer;
  let steps;
  let parameters;

  switch (topic) {
    case 'fractions': {
      if (difficulty === 1) {
        const b = pick(3, 9);
        const op = r() < 0.65 ? '+' : '-';
        let a = pick(1, b - 1);
        let c = pick(1, b - 1);
        if (op === '-' && a < c) [a, c] = [c, a];
        if (op === '-' && a === c) a = Math.min(b - 1, a + 1);
        const num = op === '+' ? a + c : a - c;
        answer = formatFraction(fraction(num, b));
        const opSym = op === '+' ? '+' : '−';
        prompt = t(
          `${a}/${b} ${opSym} ${c}/${b} işleminin sonucu nedir?`,
          `Find ${a}/${b} ${opSym} ${c}/${b}.`
        );
        steps = [
          t(`Paydalar eşit (${b}): payları ${op === '+' ? 'topla' : 'çıkar'}.`, `Common denominator (${b}): ${op === '+' ? 'add' : 'subtract'} numerators.`),
          `${a}/${b} ${opSym} ${c}/${b} = ${num}/${b}`,
          t('Sadeleştir: ', 'Simplify: ') + answer
        ];
        parameters = { a, b, c, d: b, op };
      } else if (difficulty === 2) {
        let b = pick(2, 9);
        let d = pick(2, 10);
        if (d === b) d = b + 1;
        let a = pick(1, b - 1);
        let c = pick(1, d - 1);
        const op = r() < 0.6 ? '+' : '-';
        if (op === '-' && a * d < c * b) {
          [a, b, c, d] = [c, d, a, b];
        }
        const common = lcm(b, d);
        const numA = (a * common) / b;
        const numC = (c * common) / d;
        const resNum = op === '+' ? numA + numC : numA - numC;
        const opSym = op === '+' ? '+' : '−';
        answer = formatFraction(fraction(resNum, common));
        prompt = t(
          `${a}/${b} ${opSym} ${c}/${d} işleminin sonucu nedir?`,
          `Find ${a}/${b} ${opSym} ${c}/${d}.`
        );
        steps = [
          t('Ortak payda: ', 'Common denominator: ') + common,
          `${numA}/${common} ${opSym} ${numC}/${common} = ${resNum}/${common}`,
          t('Sadeleştir: ', 'Simplify: ') + answer
        ];
        parameters = { a, b, c, d, op };
      } else {
        const b = pick(2, 9);
        const d = pick(2, 9);
        const a = pick(1, b - 1);
        const c = pick(1, d - 1);
        const op = r() < 0.5 ? '×' : '÷';
        const rawN = op === '×' ? a * c : a * d;
        const rawD = op === '×' ? b * d : b * c;
        answer = formatFraction(fraction(rawN, rawD));
        prompt = t(
          `${a}/${b} ${op} ${c}/${d} işleminin sonucu nedir?`,
          `Evaluate ${a}/${b} ${op} ${c}/${d}.`
        );
        steps = op === '×'
          ? [
              t('Payları ve paydaları çarp: ', 'Multiply numerators and denominators: ') + `(${a} × ${c}) / (${b} × ${d}) = ${rawN}/${rawD}`,
              t('Sadeleştir: ', 'Simplify: ') + answer
            ]
          : [
              t('İkinci kesri ters çevirip çarp: ', 'Multiply by the reciprocal: ') + `${a}/${b} × ${d}/${c} = ${rawN}/${rawD}`,
              t('Sadeleştir: ', 'Simplify: ') + answer
            ];
        parameters = { a, b, c, d, op };
      }
      break;
    }

    case 'ratio': {
      const a = pick(2, 4 * difficulty);
      let b = pick(2, 5 * difficulty);
      if (difficulty === 3 && a === b) b += 1;
      const k = pick(2, 7 * difficulty);
      const total = (a + b) * k;
      const askDiff = difficulty === 3 && r() < 0.5;
      if (askDiff) {
        const diff = Math.abs(a - b) * k;
        answer = String(diff);
        prompt = t(
          `Kırmızı ve mavi bilyelerin sayıları ${a}:${b} oranındadır. Toplam ${total} bilye olduğuna göre kırmızı ve mavi bilye sayılarının farkı kaçtır?`,
          `Red and blue marbles are in the ratio ${a}:${b}. Out of ${total} marbles, what is the difference between the counts of red and blue marbles?`
        );
        steps = [
          t('Toplam oran payı: ', 'Total parts: ') + `${a} + ${b} = ${a + b}`,
          `${total} ÷ ${a + b} = ${k}`,
          `|${a} − ${b}| × ${k} = ${answer}`
        ];
        parameters = { a, b, k, total, askDiff: true };
      } else {
        answer = String(a * k);
        prompt = t(
          `Kırmızı ve mavi bilyelerin sayıları ${a}:${b} oranındadır. Toplam ${total} bilyenin kaçı kırmızıdır?`,
          `Red and blue marbles are in the ratio ${a}:${b}. Of ${total} marbles, how many are red?`
        );
        steps = [
          t('Toplam oran payı: ', 'Total parts: ') + `${a} + ${b} = ${a + b}`,
          `${total} ÷ ${a + b} = ${k}`,
          `${a} × ${k} = ${answer}`
        ];
        parameters = { a, b, k, total, askDiff: false };
      }
      break;
    }

    case 'percent': {
      const n = pick(2, 12 * difficulty) * 100;
      const p = pick(1, 10 * difficulty) * 2;
      const v = (n * p) / 100;
      const mode = difficulty === 1 ? 'of' : difficulty === 2 ? (r() < 0.5 ? 'increase' : 'of') : 'discount';
      if (mode === 'discount') {
        answer = String(n - v);
        prompt = t(
          `${n} TL fiyatına %${p} indirim uygulanırsa yeni fiyat nedir?`,
          `A price of ${n} is discounted by ${p}%. Find the new price.`
        );
        steps = [`${n} × ${p}/100 = ${v}`, `${n} − ${v} = ${answer}`];
      } else if (mode === 'increase') {
        answer = String(n + v);
        prompt = t(
          `${n} TL fiyatına %${p} zam uygulanırsa yeni fiyat nedir?`,
          `A price of ${n} is increased by ${p}%. Find the new price.`
        );
        steps = [`${n} × ${p}/100 = ${v}`, `${n} + ${v} = ${answer}`];
      } else {
        answer = String(v);
        prompt = t(
          `${n} sayısının %${p} kaçı eder?`,
          `Find ${p}% of ${n}.`
        );
        steps = [`${n} × ${p}/100 = ${v}`];
      }
      parameters = { n, p, mode };
      break;
    }

    case 'factors': {
      const k = pick(2, 4 * difficulty);
      const a = k * pick(2, 6 * difficulty);
      const b = k * pick(2, 6 * difficulty);
      const isGcd = difficulty === 1 ? true : difficulty === 2 ? r() < 0.5 : r() < 0.4;
      const name = strings[language][isGcd ? 'gcd' : 'lcm'];
      const g = gcd(a, b);
      answer = String(isGcd ? g : lcm(a, b));
      prompt = t(
        `${a} ve ${b} sayılarının ${name} değeri nedir?`,
        `Find the ${name} of ${a} and ${b}.`
      );
      steps = [];
      let x = Math.max(a, b);
      let y = Math.min(a, b);
      while (y) {
        steps.push(`${x} = ${Math.floor(x / y)} × ${y} + ${x % y}`);
        [x, y] = [y, x % y];
      }
      steps.push(`${strings[language].gcd} = ${g}`);
      if (!isGcd) steps.push(`${a} × ${b} ÷ ${g} = ${answer}`);
      parameters = { a, b, isGcd };
      break;
    }

    case 'equations': {
      if (difficulty === 1) {
        const a = pick(2, 5);
        const x = pick(1, 8);
        const b = pick(1, 10);
        const c = a * x + b;
        answer = String(x);
        prompt = t(`${a}x + ${b} = ${c} ise x kaçtır?`, `Solve ${a}x + ${b} = ${c}.`);
        steps = [`${a}x = ${c} − ${b}`, `${a}x = ${a * x}`, `x = ${a * x} ÷ ${a} = ${answer}`];
        parameters = { a, b, c, form: 'add' };
      } else if (difficulty === 2) {
        const a = pick(2, 8);
        const x = pick(2, 12);
        const b = pick(1, a * x - 1);
        const c = a * x - b;
        answer = String(x);
        prompt = t(`${a}x − ${b} = ${c} ise x kaçtır?`, `Solve ${a}x − ${b} = ${c}.`);
        steps = [`${a}x = ${c} + ${b}`, `${a}x = ${a * x}`, `x = ${a * x} ÷ ${a} = ${answer}`];
        parameters = { a, b, c, form: 'sub' };
      } else {
        const a = pick(2, 7);
        const x = pick(1, 12);
        const b = pick(1, 9);
        const c = a * (x + b);
        answer = String(x);
        prompt = t(`${a}(x + ${b}) = ${c} ise x kaçtır?`, `Solve ${a}(x + ${b}) = ${c}.`);
        steps = [
          `x + ${b} = ${c} ÷ ${a} = ${x + b}`,
          `x = ${x + b} − ${b} = ${answer}`
        ];
        parameters = { a, b, c, form: 'paren' };
      }
      break;
    }

    case 'probability': {
      const a = pick(1, 6 * difficulty);
      const b = pick(1, 8 * difficulty);
      const c = difficulty === 3 ? pick(1, 6) : 0;
      const total = a + b + c;
      answer = formatFraction(fraction(a, total));
      prompt = c > 0
        ? t(
            `Bir torbada ${a} kırmızı, ${b} mavi ve ${c} yeşil top vardır. Rastgele seçilen bir topun kırmızı olma olasılığı nedir?`,
            `A bag contains ${a} red, ${b} blue, and ${c} green balls. What is the probability of drawing a red ball at random?`
          )
        : t(
            `Bir torbada ${a} kırmızı ve ${b} mavi top vardır. Rastgele seçilen bir topun kırmızı olma olasılığı nedir?`,
            `A bag contains ${a} red and ${b} blue balls. What is the probability of drawing a red ball at random?`
          );
      steps = [
        t('Tüm eş olasılıklı sonuçlar: ', 'Total equally likely outcomes: ') + total,
        t('İstenen sonuçlar: ', 'Favorable outcomes: ') + a,
        `${a}/${total} = ${answer}`
      ];
      parameters = { a, b, c };
      break;
    }

    case 'exponents': {
      if (difficulty < 3) {
        const a = pick(2, 3 + difficulty);
        const p = pick(1, 3);
        const q = pick(1, difficulty + 1);
        answer = String(a ** (p + q));
        prompt = t(
          `${a}^${p} × ${a}^${q} işleminin sonucu nedir?`,
          `Evaluate ${a}^${p} × ${a}^${q}.`
        );
        steps = [
          t('Tabanlar eşit: üsleri topla.', 'Same base: add exponents.'),
          `${a}^(${p} + ${q}) = ${a}^${p + q} = ${answer}`
        ];
        parameters = { a, p, q, op: 'mul' };
      } else if (r() < 0.5) {
        const a = pick(2, 5);
        const q = pick(1, 3);
        const p = q + pick(2, 4);
        answer = String(a ** (p - q));
        prompt = t(
          `${a}^${p} ÷ ${a}^${q} işleminin sonucu nedir?`,
          `Evaluate ${a}^${p} ÷ ${a}^${q}.`
        );
        steps = [
          t('Tabanlar eşit: üsleri çıkar.', 'Same base: subtract exponents.'),
          `${a}^(${p} − ${q}) = ${a}^${p - q} = ${answer}`
        ];
        parameters = { a, p, q, op: 'div' };
      } else {
        const a = pick(2, 3);
        const p = pick(2, 3);
        const q = pick(2, 3);
        answer = String(a ** (p * q));
        prompt = t(
          `(${a}^${p})^${q} işleminin sonucu nedir?`,
          `Evaluate (${a}^${p})^${q}.`
        );
        steps = [
          t('Üssün üssünde üsler çarpılır.', 'Power of a power: multiply exponents.'),
          `${a}^(${p} × ${q}) = ${a}^${p * q} = ${answer}`
        ];
        parameters = { a, p, q, op: 'pow' };
      }
      break;
    }

    case 'geometry': {
      const a = pick(2, 8 * difficulty);
      const b = pick(2, 9 * difficulty);
      const area = difficulty !== 2;
      answer = String(area ? a * b : 2 * (a + b));
      prompt = t(
        `Kenarları ${a} cm ve ${b} cm olan dikdörtgenin ${area ? 'alanı' : 'çevresi'} kaçtır?`,
        `Find the ${area ? 'area' : 'perimeter'} of a rectangle measuring ${a} cm by ${b} cm.`
      );
      steps = [area ? `${a} × ${b} = ${answer} cm²` : `2 × (${a} + ${b}) = ${answer} cm`];
      parameters = { a, b, area };
      break;
    }

    case 'integers': {
      if (difficulty === 1) {
        const a = -pick(2, 15);
        const b = r() < 0.5 ? pick(2, 15) : -pick(2, 12);
        const op = r() < 0.5 ? '+' : '-';
        const res = op === '+' ? a + b : a - b;
        const opSym = op === '+' ? '+' : '−';
        answer = String(res);
        prompt = t(
          `${fmtSigned(a)} ${opSym} ${fmtSigned(b)} işleminin sonucu nedir?`,
          `Evaluate ${fmtSigned(a)} ${opSym} ${fmtSigned(b)}.`
        );
        steps = op === '+'
          ? [t('İşaretlere dikkat ederek topla: ', 'Add signed integers: ') + `${fmtSigned(a)} + ${fmtSigned(b)} = ${answer}`]
          : [
              t('Çıkarmayı ters işaretliyle toplamaya çevir: ', 'Rewrite subtraction as adding the opposite: ') +
                `${fmtSigned(a)} + ${fmtSigned(-b)} = ${answer}`
            ];
        parameters = { a, b, op };
      } else if (difficulty === 2) {
        const op = r() < 0.5 ? '×' : '÷';
        if (op === '×') {
          const a = -pick(2, 9);
          const b = r() < 0.5 ? -pick(2, 9) : pick(2, 9);
          answer = String(a * b);
          prompt = t(
            `${fmtSigned(a)} × ${fmtSigned(b)} işleminin sonucu nedir?`,
            `Evaluate ${fmtSigned(a)} × ${fmtSigned(b)}.`
          );
          steps = [
            t(
              b < 0 ? 'Aynı işaretli iki tam sayının çarpımı pozitiftir.' : 'Zıt işaretli iki tam sayının çarpımı negatiftir.',
              b < 0 ? 'Product of two negative integers is positive.' : 'Product of opposite signs is negative.'
            ),
            `${fmtSigned(a)} × ${fmtSigned(b)} = ${answer}`
          ];
          parameters = { a, b, op };
        } else {
          const divisor = r() < 0.5 ? -pick(2, 9) : pick(2, 9);
          const quotient = divisor < 0 ? pick(2, 9) : -pick(2, 9);
          const dividend = divisor * quotient;
          answer = String(quotient);
          prompt = t(
            `${fmtSigned(dividend)} ÷ ${fmtSigned(divisor)} işleminin sonucu nedir?`,
            `Evaluate ${fmtSigned(dividend)} ÷ ${fmtSigned(divisor)}.`
          );
          steps = [
            t('Mutlak değerleri böl ve işareti belirle: ', 'Divide absolute values and apply sign rule: ') +
              `${Math.abs(dividend)} ÷ ${Math.abs(divisor)} = ${Math.abs(quotient)}`,
            `${fmtSigned(dividend)} ÷ ${fmtSigned(divisor)} = ${answer}`
          ];
          parameters = { a: dividend, b: divisor, op };
        }
      } else {
        const a = -pick(2, 7);
        const b = pick(2, 8);
        const c = pick(5, 25);
        const prod = a * b;
        const res = c + prod;
        answer = String(res);
        prompt = t(
          `${c} + ${fmtSigned(a)} × ${b} işleminin sonucu nedir?`,
          `Evaluate ${c} + ${fmtSigned(a)} × ${b}.`
        );
        steps = [
          t('İşlem önceliği: önce çarpma yapılır.', 'Order of operations: multiply first.'),
          `${fmtSigned(a)} × ${b} = ${prod}`,
          `${c} + ${fmtSigned(prod)} = ${answer}`
        ];
        parameters = { a, b, c, op: 'mixed' };
      }
      break;
    }

    case 'roots': {
      if (difficulty === 1) {
        const k = pick(2, 15);
        const sq = k * k;
        answer = String(k);
        prompt = t(`√${sq} ifadesinin değeri nedir?`, `Find the value of √${sq}.`);
        steps = [`${k} × ${k} = ${sq}`, `√${sq} = ${k}`];
        parameters = { sq, k, mode: 'single' };
      } else if (difficulty === 2) {
        const a = pick(3, 12);
        const b = pick(2, a - 1);
        const op = r() < 0.5 ? '+' : '-';
        const res = op === '+' ? a + b : a - b;
        const opSym = op === '+' ? '+' : '−';
        answer = String(res);
        prompt = t(
          `√${a * a} ${opSym} √${b * b} işleminin sonucu nedir?`,
          `Evaluate √${a * a} ${opSym} √${b * b}.`
        );
        steps = [
          `√${a * a} = ${a}, √${b * b} = ${b}`,
          `${a} ${opSym} ${b} = ${answer}`
        ];
        parameters = { a, b, op, mode: 'combine' };
      } else {
        const mList = [2, 3, 5];
        const m = mList[pick(0, mList.length - 1)];
        const a = pick(2, 5);
        const b = pick(2, 5);
        const radA = a * a * m;
        const radB = b * b * m;
        const res = a * b * m;
        answer = String(res);
        prompt = t(
          `√${radA} × √${radB} işleminin sonucu nedir?`,
          `Evaluate √${radA} × √${radB}.`
        );
        steps = [
          `√${radA} = ${a}√${m}, √${radB} = ${b}√${m}`,
          `(${a} × ${b}) × (√${m} × √${m}) = ${a * b} × ${m} = ${answer}`
        ];
        parameters = { a, b, m, radA, radB, mode: 'mul' };
      }
      break;
    }

    case 'algebra': {
      if (difficulty === 1) {
        const a = pick(2, 7);
        const b = pick(1, 12);
        const val = pick(2, 9);
        const res = a * val + b;
        answer = String(res);
        prompt = t(
          `x = ${val} için ${a}x + ${b} cebirsel ifadesinin değeri kaçtır?`,
          `Evaluate ${a}x + ${b} when x = ${val}.`
        );
        steps = [`${a} × ${val} + ${b} = ${a * val} + ${b} = ${answer}`];
        parameters = { a, b, val, form: 'linear' };
      } else if (difficulty === 2) {
        const a = pick(2, 8);
        const b = pick(1, 15);
        const val = -pick(1, 7);
        const res = a * val - b;
        answer = String(res);
        prompt = t(
          `x = ${val} için ${a}x − ${b} cebirsel ifadesinin değeri kaçtır?`,
          `Evaluate ${a}x − ${b} when x = ${val}.`
        );
        steps = [
          `${a} × ${fmtSigned(val)} − ${b} = ${a * val} − ${b} = ${answer}`
        ];
        parameters = { a, b, val, form: 'linear-sub' };
      } else {
        const a = pick(2, 6);
        const b = pick(1, 10);
        const val = pick(2, 7);
        const res = val * val + a * val + b;
        answer = String(res);
        prompt = t(
          `x = ${val} için x² + ${a}x + ${b} cebirsel ifadesinin değeri kaçtır?`,
          `Evaluate x² + ${a}x + ${b} when x = ${val}.`
        );
        steps = [
          `${val}² + ${a} × ${val} + ${b} = ${val * val} + ${a * val} + ${b} = ${answer}`
        ];
        parameters = { a, b, val, form: 'quadratic' };
      }
      break;
    }

    case 'inequalities': {
      if (difficulty === 1) {
        const b = pick(2, 12);
        const c = pick(b + 3, b + 20);
        const res = c - b - 1;
        answer = String(res);
        prompt = t(
          `x + ${b} < ${c} eşitsizliğini sağlayan en büyük tam sayı kaçtır?`,
          `What is the largest integer x satisfying x + ${b} < ${c}?`
        );
        steps = [
          `x < ${c} − ${b}`,
          `x < ${c - b}`,
          t('En büyük tam sayı: ', 'Largest integer: ') + answer
        ];
        parameters = { a: 1, b, c, dir: '<' };
      } else if (difficulty === 2) {
        const a = pick(2, 6);
        const b = pick(1, 10);
        const c = pick(b + a + 2, b + a * 9);
        const res = Math.ceil((c - b) / a) - 1;
        answer = String(res);
        prompt = t(
          `${a}x + ${b} < ${c} eşitsizliğini sağlayan en büyük tam sayı kaçtır?`,
          `What is the largest integer x satisfying ${a}x + ${b} < ${c}?`
        );
        steps = [
          `${a}x < ${c} − ${b} = ${c - b}`,
          `x < ${(c - b)}/${a}`,
          t('En büyük tam sayı: ', 'Largest integer: ') + answer
        ];
        parameters = { a, b, c, dir: '<' };
      } else {
        const a = pick(2, 6);
        const b = pick(1, 12);
        const c = pick(4, 30);
        const res = Math.ceil((c + b) / a);
        answer = String(res);
        prompt = t(
          `${a}x − ${b} ≥ ${c} eşitsizliğini sağlayan en küçük tam sayı kaçtır?`,
          `What is the smallest integer x satisfying ${a}x − ${b} ≥ ${c}?`
        );
        steps = [
          `${a}x ≥ ${c} + ${b} = ${c + b}`,
          `x ≥ ${c + b}/${a}`,
          t('En küçük tam sayı: ', 'Smallest integer: ') + answer
        ];
        parameters = { a, b, c, dir: '>=' };
      }
      break;
    }

    case 'triangles': {
      if (difficulty === 1) {
        const angleA = pick(25, 85);
        const angleB = pick(25, 145 - angleA);
        const angleC = 180 - angleA - angleB;
        answer = String(angleC);
        prompt = t(
          `İki iç açısı ${angleA}° ve ${angleB}° olan bir üçgenin üçüncü iç açısı kaç derecedir?`,
          `Two interior angles of a triangle measure ${angleA}° and ${angleB}°. What is the third angle in degrees?`
        );
        steps = [
          t('Üçgenin iç açıları toplamı 180° dir.', 'The interior angles of a triangle sum to 180°.'),
          `${angleA}° + ${angleB}° = ${angleA + angleB}°`,
          `180° − ${angleA + angleB}° = ${angleC}°`
        ];
        parameters = { angleA, angleB, mode: 'angles' };
      } else if (difficulty === 2) {
        const base = pick(2, 12) * 2;
        const height = pick(3, 15);
        const area = (base * height) / 2;
        answer = String(area);
        prompt = t(
          `Tabanı ${base} cm ve bu tabana ait yüksekliği ${height} cm olan üçgenin alanı kaç cm² dir?`,
          `Find the area (in cm²) of a triangle with base ${base} cm and height ${height} cm.`
        );
        steps = [
          t('Alan = (taban × yükseklik) ÷ 2', 'Area = (base × height) ÷ 2'),
          `(${base} × ${height}) ÷ 2 = ${base * height} ÷ 2 = ${answer} cm²`
        ];
        parameters = { base, height, mode: 'area' };
      } else {
        const [pa, pb, pc] = PYTHAGOREAN_TRIPLES[pick(0, PYTHAGOREAN_TRIPLES.length - 1)];
        const k = pick(1, 4);
        const a = pa * k;
        const b = pb * k;
        const c = pc * k;
        answer = String(c);
        prompt = t(
          `Dik kenarları ${a} cm ve ${b} cm olan dik üçgenin hipotenüsü kaç cm'dir?`,
          `A right triangle has legs of ${a} cm and ${b} cm. Find the hypotenuse in cm.`
        );
        steps = [
          t('Pisagor bağıntısı: c² = a² + b²', 'Pythagorean theorem: c² = a² + b²'),
          `c² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}`,
          `c = √${c * c} = ${answer} cm`
        ];
        parameters = { a, b, c, mode: 'pythagoras' };
      }
      break;
    }

    case 'circles': {
      const pi = 3;
      if (difficulty === 1) {
        const radius = pick(2, 15);
        const circumference = 2 * pi * radius;
        answer = String(circumference);
        prompt = t(
          `Yarıçapı ${radius} cm olan çemberin çevresi kaç cm'dir? (π = 3 alınız)`,
          `Find the circumference (in cm) of a circle with radius ${radius} cm. (Use π = 3)`
        );
        steps = [
          t('Çevre = 2 × π × r', 'Circumference = 2 × π × r'),
          `2 × 3 × ${radius} = ${answer} cm`
        ];
        parameters = { radius, pi, mode: 'circumference' };
      } else if (difficulty === 2) {
        const radius = pick(2, 10);
        const area = pi * radius * radius;
        answer = String(area);
        prompt = t(
          `Yarıçapı ${radius} cm olan dairenin alanı kaç cm² dir? (π = 3 alınız)`,
          `Find the area (in cm²) of a circle with radius ${radius} cm. (Use π = 3)`
        );
        steps = [
          t('Alan = π × r²', 'Area = π × r²'),
          `3 × ${radius}² = 3 × ${radius * radius} = ${answer} cm²`
        ];
        parameters = { radius, pi, mode: 'area' };
      } else {
        const radius = pick(3, 12);
        const diameter = radius * 2;
        const area = pi * radius * radius;
        answer = String(area);
        prompt = t(
          `Çapı ${diameter} cm olan dairenin alanı kaç cm² dir? (π = 3 alınız)`,
          `Find the area (in cm²) of a circle with diameter ${diameter} cm. (Use π = 3)`
        );
        steps = [
          t(`Yarıçap: r = ${diameter} ÷ 2 = ${radius} cm`, `Radius: r = ${diameter} ÷ 2 = ${radius} cm`),
          `3 × ${radius}² = 3 × ${radius * radius} = ${answer} cm²`
        ];
        parameters = { radius, diameter, pi, mode: 'area-diameter' };
      }
      break;
    }
  }

  return {
    topic,
    label: strings[language][topic],
    difficulty,
    language,
    prompt,
    answer,
    steps,
    parameters
  };
}
