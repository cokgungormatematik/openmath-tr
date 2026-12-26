# OpenMath TR

[![Tests](https://github.com/cokgungormatematik/openmath-tr/actions/workflows/test.yml/badge.svg)](https://github.com/cokgungormatematik/openmath-tr/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js >=20](https://img.shields.io/badge/node-%3E%3D20-brightgreen.svg)](package.json)

A dependency-free, deterministic JavaScript/TypeScript toolkit, CLI, and interactive web studio for generating original math worksheets, multiple-choice quizzes, automated grading reports, and worked solutions in Turkish and English.

**[Türkçe Dokümantasyon](README.md)** · **[Web Studio (`docs/`)](docs/index.html)** · **[Changelog](CHANGELOG.md)** · **[Contributing](CONTRIBUTING.md)** · **[Security](SECURITY.md)**

> Version 0.2.0 supports suggested practice groups for grades 5–8. It is not an official curriculum mapping or examination question bank.

## Features

- **Zero dependencies:** Pure ES modules for Node.js (`>=20`) and modern browsers.
- **14 topics across 3 difficulty levels:** Fractions (4 operations), ratios, percentages (of/increase/discount), GCD/LCM, linear equations, inequalities, signed integers, square roots, algebraic evaluation, probability, exponents, rectangles, triangles (angles/area/Pythagorean triples), and circles (`π = 3`).
- **Pedagogical multiple choice & grading:** Topic-aware `A/B/C/D` distractors (`generateChoices`), flexible equivalence checking (`checkAnswer` supporting fractions, comma decimals, units, and choice letters), and per-topic scoring (`gradeWorksheet`).
- **Print-ready export:** Standalone A4 **HTML** (with separate page-break answer key and student header), **Markdown**, plain text, and student-only **JSON** (`formatWorksheet`).
- **Interactive web studio (`docs/`):** Ready for GitHub Pages with both Teacher Worksheet mode and Student Practice mode.
- **TypeScript support:** Built-in definitions in [src/index.d.ts](src/index.d.ts).

## Quick start

Use Node.js 20 or newer.

```sh
git clone https://github.com/cokgungormatematik/openmath-tr.git
cd openmath-tr
npm test

# Export a printable A4 HTML worksheet with A/B/C/D choices
node src/cli.js --grade 8 --count 10 --difficulty 2 --language en --seed 2026 --choices --format html --out worksheet.html

# Export a student-only Markdown worksheet (no answer key)
node src/cli.js --topic fractions --difficulty 3 --count 6 --language en --format markdown --no-answers

# List all 14 topic keys
node src/cli.js --list-topics
```

Install locally into another project via `npm install /path/to/openmath-tr`.

## CLI Options

| Flag | Description | Default |
| --- | --- | --- |
| `--grade` | Suggested grade topic pool (`5`–`8`) | `6` |
| `--count` | Number of questions (`1`–`100`) | `10` |
| `--difficulty` | Difficulty level (`1`–`3`) | `1` |
| `--language` | Output language (`tr` \| `en`) | `tr` |
| `--seed` | Integer seed for reproducibility | `1` |
| `--topic` | Specific topic key (overrides `--grade` pool) | — |
| `--choices` | Include pedagogical `A/B/C/D` multiple-choice options | `false` |
| `--format` | Output format (`text` \| `markdown` \| `html` \| `json`) | `text` |
| `--json` | Shortcut for `--format json` | — |
| `--no-answers` | Omit answer key (student worksheet) | `false` |
| `--no-steps` | Show final answers without solution steps | `false` |
| `--title` | Custom worksheet title | — |
| `--out`, `-o` | Write output to a file instead of stdout | stdout |
| `--list-topics` | Print all 14 topic keys and TR/EN labels | — |
| `--version`, `-v` | Print version | — |
| `--help`, `-h` | Show usage summary | — |

## JavaScript / TypeScript API

```js
import {
  generateWorksheet,
  formatWorksheet,
  checkAnswer,
  gradeWorksheet
} from 'openmath-tr';

const worksheet = generateWorksheet({
  grade: 8,
  count: 10,
  difficulty: 2,
  language: 'en',
  seed: 2026,
  includeChoices: true
});

const html = formatWorksheet(worksheet, {
  format: 'html',
  title: 'Grade 8 Weekly Practice',
  separateAnswerKey: true,
  meta: { grade: 8, difficulty: 2, seed: 2026 }
});

const check = checkAnswer(worksheet[0], '2/4');
const report = gradeWorksheet(worksheet, ['A', 'B', 'C']);
console.log(report.score, report.byTopic);
```

All 14 topic keys: `fractions`, `ratio`, `percent`, `factors`, `equations`, `inequalities`, `integers`, `roots`, `algebra`, `probability`, `exponents`, `geometry`, `triangles`, `circles`.

Difficulty is not empirically calibrated; review generated material before classroom use.

## Interactive Web Studio (`docs/`)

The `docs/` directory contains a zero-build bilingual web app ready for GitHub Pages (`.github/workflows/pages.yml`). After modifying `src/`, run `npm run build:web` to sync `docs/lib/`.

## Community & License

Contributions and translations are welcome.

- Contributing guide: [CONTRIBUTING.md](CONTRIBUTING.md)
- Code of Conduct: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
- Security Policy: [SECURITY.md](SECURITY.md)
- Changelog: [CHANGELOG.md](CHANGELOG.md)

Licensed under [MIT](LICENSE).
