# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
