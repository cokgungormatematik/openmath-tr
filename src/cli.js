#!/usr/bin/env node
import { writeFileSync, readFileSync } from 'node:fs';
import { generateWorksheet, formatWorksheet, topics, topicLabel } from './index.js';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const args = process.argv.slice(2);

const HELP_TEXT = `openmath-tr v${pkg.version}
Usage:
  openmath-tr [options]

Options:
  --grade <5-8>            Suggested grade topic pool (default: 6)
  --count <1-100>          Number of questions (default: 10)
  --difficulty <1-3>       Difficulty level (default: 1)
  --language <tr|en>       Output language (default: tr)
  --seed <integer>         Deterministic seed (default: 1)
  --topic <key>            Single topic key (overrides --grade)
  --choices                Include A/B/C/D multiple-choice distractors
  --format <type>          Output format: text | markdown | html | json (default: text)
  --json                   Shortcut for --format json
  --no-answers             Omit the answer key (student worksheet only)
  --no-steps               Show final answers without worked steps
  --title <text>           Custom worksheet title
  --out, -o <file>         Write output to a file instead of stdout
  --list-topics            Print all available topic keys and labels
  --version, -v            Print version
  --help, -h               Show this help message`;

if (args.includes('--help') || args.includes('-h')) {
  console.log(HELP_TEXT);
} else if (args.includes('--version') || args.includes('-v')) {
  console.log(pkg.version);
} else if (args.includes('--list-topics')) {
  for (const key of topics) {
    console.log(`${key.padEnd(14)} ${topicLabel(key, 'tr').padEnd(22)} ${topicLabel(key, 'en')}`);
  }
} else {
  try {
    const options = {};
    let format = 'text';
    let includeAnswers = true;
    let includeSteps = true;
    let title;
    let outFile;

    const valueFlags = new Set([
      '--grade',
      '--count',
      '--difficulty',
      '--language',
      '--seed',
      '--topic',
      '--format',
      '--title',
      '--out',
      '-o'
    ]);

    for (let i = 0; i < args.length; i++) {
      const key = args[i];
      if (key === '--json') {
        format = 'json';
        continue;
      }
      if (key === '--choices') {
        options.includeChoices = true;
        continue;
      }
      if (key === '--no-answers') {
        includeAnswers = false;
        continue;
      }
      if (key === '--no-steps') {
        includeSteps = false;
        continue;
      }
      if (!valueFlags.has(key) || args[i + 1] === undefined || args[i + 1].startsWith('--')) {
        throw new Error('Invalid argument: ' + key);
      }
      const val = args[++i];
      if (key === '--format') {
        format = val;
      } else if (key === '--title') {
        title = val;
      } else if (key === '--out' || key === '-o') {
        outFile = val;
      } else {
        const name = key.slice(2);
        options[name] = ['grade', 'count', 'difficulty', 'seed'].includes(name) ? Number(val) : val;
      }
    }

    const questions = generateWorksheet(options);
    const output = formatWorksheet(questions, {
      format,
      language: options.language,
      title,
      includeAnswers,
      includeSteps,
      meta: {
        grade: options.topic ? undefined : (options.grade ?? 6),
        difficulty: options.difficulty ?? 1,
        seed: options.seed ?? 1
      }
    });

    if (outFile) {
      writeFileSync(outFile, output, 'utf8');
    } else {
      console.log(output);
    }
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
