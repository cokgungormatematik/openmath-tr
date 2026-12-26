# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2026-12-26

### Added
- **6 new math topics (14 total):** `integers` (signed arithmetic & order of operations), `roots` (square roots), `algebra` (algebraic evaluation), `inequalities` (linear integer bounds), `triangles` (angles, area, Pythagorean triples), and `circles` (circumference & area with π = 3).
- **Expanded original topics:** 4-operation fractions (`+`, `−`, `×`, `÷`), percentage increase & discount, subtraction/parenthesis equations, division/power exponents, and 3-color probability.
- **Multiple-choice & grading API:** `generateChoices` (topic-aware pedagogical A/B/C/D distractors), `includeChoices` option, `parseRational`, `checkAnswer` (fractions, comma decimals, units, choice letters), and `gradeWorksheet` (score + per-topic accuracy breakdown).
- **Printable worksheet formatters:** `formatWorksheet` supporting `text`, `markdown`, A4 print-ready `html` (with separate page-break answer key & student header), and student-only `json`.
- **Upgraded CLI:** Added `--format`, `--choices`, `--no-answers`, `--no-steps`, `--title`, `--out`/`-o`, `--list-topics`, and `--version`.
- **Interactive GitHub Pages web studio (`docs/`):** Bilingual teacher worksheet builder (Print/PDF, HTML, Markdown, JSON export + shareable seed URLs) and interactive student practice mode with instant grading and topic breakdown.

## [0.1.0] - 2026-12-24

### Added
- Dependency-free math question and worksheet generator (`generateQuestion`, `generateWorksheet`) for Turkish (`tr`) and English (`en`).
- 8 topic generators across 3 difficulty levels: `fractions`, `ratio`, `percent`, `factors`, `equations`, `probability`, `exponents`, and `geometry`.
- Deterministic Mulberry32 PRNG (`seededRandom`) for reproducible worksheets.
- Exact integer/fraction math helpers (`gcd`, `lcm`, `fraction`, `formatFraction`, `topicsForGrade`).
- CLI tool (`openmath-tr`) supporting `--grade`, `--count`, `--difficulty`, `--language`, `--seed`, `--topic`, `--json`, and `--help`.
- TypeScript type definitions (`src/index.d.ts`).
- Automated test suite for core math logic and CLI behavior, plus GitHub Actions CI across Node.js 20, 22, and 24.
- Open-source community documentation (`README.md`, `README.en.md`, `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, issue & PR templates).
