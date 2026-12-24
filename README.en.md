# OpenMath TR

[![Tests](https://github.com/cokgungormatematik/openmath-tr/actions/workflows/test.yml/badge.svg)](https://github.com/cokgungormatematik/openmath-tr/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js >=20](https://img.shields.io/badge/node-%3E%3D20-brightgreen.svg)](package.json)

A dependency-free, deterministic JavaScript/TypeScript toolkit and CLI for generating original math practice in Turkish and English, with worked step-by-step solutions and reproducible worksheets.

**[Türkçe Dokümantasyon](README.md)** · **[Changelog](CHANGELOG.md)** · **[Contributing](CONTRIBUTING.md)** · **[Security](SECURITY.md)**

> Version 0.1.0 supports suggested practice groups for grades 5–8. It is not an official curriculum mapping or examination question bank.

## Features

- **Zero dependencies:** Runs on standard Node.js (`>=20`) with no third-party runtime packages.
- **Bilingual output:** Generates prompts and step-by-step worked solutions in Turkish (`tr`) and English (`en`).
- **Deterministic seeds:** The same seed and options always reproduce the exact same worksheet and answer key.
- **TypeScript support:** Ships with built-in type definitions (`src/index.d.ts`).
- **CLI & JSON mode:** Generate printable worksheets directly in the terminal or pipe structured JSON with `--json`.

## Quick start

Use Node.js 20 or newer.

```sh
git clone https://github.com/cokgungormatematik/openmath-tr.git
cd openmath-tr
npm test
npm run demo -- --grade 6 --count 2 --difficulty 2 --seed 42 --language en
node src/cli.js --topic fractions --seed 42 --json
```

Sample CLI output (`node src/cli.js --grade 6 --count 2 --difficulty 2 --seed 42 --language en`):

```text
1. Find the GCD of 55 and 45.
2. Find 4/7 + 4/5.

Answer key
1. 5
   55 = 1 × 45 + 10
   45 = 4 × 10 + 5
   10 = 2 × 5 + 0
   GCD = 5
2. 48/35
   Common denominator: 35
   20/35 + 28/35 = 48/35
   Simplify: 48/35
```

Install the local project into your own package using `npm install /path/to/openmath-tr`. Registry publication has not been assumed.

## CLI Options

| Flag | Description | Default |
| --- | --- | --- |
| `--grade` | Suggested grade topic pool (`5`–`8`) | `6` |
| `--count` | Number of questions (`1`–`100`) | `10` |
| `--difficulty` | Difficulty level (`1`–`3`) | `1` |
| `--language` | Output language (`tr` \| `en`) | `tr` |
| `--seed` | Integer seed for reproducibility | `1` |
| `--topic` | Specific topic key (overrides `--grade` pool) | — |
| `--json` | Emit structured JSON | `false` |
| `--help` | Show usage summary | — |

## JavaScript / TypeScript API

```js
import { generateQuestion, generateWorksheet, seededRandom } from 'openmath-tr';

const question = generateQuestion({
  topic: 'fractions',
  difficulty: 2,
  language: 'en',
  random: seededRandom(42)
});

const questions = generateWorksheet({
  grade: 6,
  count: 5,
  difficulty: 2,
  language: 'en',
  seed: 42
});
```

Eight topic keys: `fractions`, `ratio`, `percent`, `factors`, `equations`, `probability`, `exponents`, `geometry`. Additional exported utilities: `topics`, `topicsForGrade`, `seededRandom`, `gcd`, `lcm`, `fraction`, and `formatFraction`.

Difficulty ranges from 1 to 3. Questions include a prompt, exact answer, worked solution steps, and generation parameters. Same seed and options reproduce a worksheet. Difficulty is not empirically calibrated; review generated material before classroom use.

## Community & License

Contributions and translations are welcome.

- Contributing guide: [CONTRIBUTING.md](CONTRIBUTING.md)
- Code of Conduct: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
- Security Policy: [SECURITY.md](SECURITY.md)
- Changelog: [CHANGELOG.md](CHANGELOG.md)

Licensed under [MIT](LICENSE).
