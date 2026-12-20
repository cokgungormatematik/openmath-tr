# OpenMath TR

A dependency-free JavaScript toolkit for generating original math practice in Turkish and English, with worked solutions and reproducible worksheets.

Version 0.1.0 supports suggested practice groups for grades 5–8. It is not an official curriculum or examination question bank.

## Quick start

Use Node.js 20 or newer.

```sh
npm test
npm run demo -- --grade 8 --count 5 --difficulty 2 --language en
node src/cli.js --topic fractions --seed 42 --json
```

Install the local project into your own package using `npm install /path/to/OpenMath-TR`. Registry publication has not been assumed.

```js
import { generateWorksheet } from 'openmath-tr';
const questions = generateWorksheet({
  grade: 6, count: 5, difficulty: 2, language: 'en', seed: 42
});
```

Eight topic keys: fractions, ratio, percent, factors, equations, probability, exponents, geometry. Difficulty ranges from 1 to 3. Questions include a prompt, exact answer, worked solution steps, and generation parameters. Same seed and options reproduce a worksheet. Difficulty is not empirically calibrated. Review generated material before classroom use.

Contributions and translations welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). Licensed under [MIT](LICENSE).
