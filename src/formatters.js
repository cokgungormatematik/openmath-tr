/** Printable worksheet formatters: text, markdown, HTML (A4 print-ready), and JSON. */

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function defaultTitle(language) {
  return language === 'en' ? 'OpenMath TR — Math Practice Worksheet' : 'OpenMath TR — Matematik Çalışma Kâğıdı';
}

function labelsFor(language) {
  if (language === 'en') {
    return {
      answerKey: 'Answer Key',
      name: 'Name',
      date: 'Date',
      score: 'Score',
      grade: 'Grade',
      difficulty: 'Difficulty',
      seed: 'Seed',
      questions: 'Questions',
      correctOption: 'Choice'
    };
  }
  return {
    answerKey: 'Cevap Anahtarı',
    name: 'Ad Soyad',
    date: 'Tarih',
    score: 'Puan',
    grade: 'Sınıf',
    difficulty: 'Zorluk',
    seed: 'Tohum (Seed)',
    questions: 'Soru Sayısı',
    correctOption: 'Şık'
  };
}

/**
 * Format a generated worksheet into plain text, Markdown, print-ready HTML, or JSON.
 */
export function formatWorksheet(
  questions,
  {
    format = 'text',
    language,
    title,
    includeAnswers = true,
    includeSteps = true,
    separateAnswerKey = true,
    meta = {}
  } = {}
) {
  if (!Array.isArray(questions)) {
    throw new TypeError('questions must be an array');
  }
  const normalizedFormat = format === 'md' ? 'markdown' : format;
  if (!['text', 'markdown', 'html', 'json'].includes(normalizedFormat)) {
    throw new RangeError('Format must be text, markdown, html, or json');
  }

  const lang = language || questions[0]?.language || 'tr';
  const heading = title || defaultTitle(lang);
  const L = labelsFor(lang);

  if (normalizedFormat === 'json') {
    const payload = includeAnswers
      ? questions
      : questions.map(({ answer: _a, steps: _s, correctChoice: _cc, choices, ...rest }) => ({
          ...rest,
          ...(choices ? { choices: choices.map(({ label, value }) => ({ label, value })) } : {})
        }));
    return JSON.stringify(payload, null, 2);
  }

  if (normalizedFormat === 'text') {
    const lines = [];
    if (title) {
      lines.push(heading, '');
    }
    questions.forEach((q, idx) => {
      lines.push(`${idx + 1}. ${q.prompt}`);
      if (Array.isArray(q.choices)) {
        lines.push('   ' + q.choices.map((c) => `${c.label}) ${c.value}`).join('    '));
      }
    });

    if (includeAnswers) {
      lines.push('', L.answerKey);
      questions.forEach((q, idx) => {
        const prefix = q.correctChoice ? `${q.correctChoice}) ` : '';
        lines.push(`${idx + 1}. ${prefix}${q.answer}`);
        if (includeSteps && Array.isArray(q.steps)) {
          q.steps.forEach((step) => lines.push(`   ${step}`));
        }
      });
    }
    return lines.join('\n');
  }

  if (normalizedFormat === 'markdown') {
    const lines = [`# ${heading}`, ''];
    const metaParts = [];
    if (meta.grade !== undefined) metaParts.push(`**${L.grade}:** ${meta.grade}`);
    if (meta.difficulty !== undefined) metaParts.push(`**${L.difficulty}:** ${meta.difficulty}/3`);
    if (meta.seed !== undefined) metaParts.push(`**${L.seed}:** \`${meta.seed}\``);
    metaParts.push(`**${L.questions}:** ${questions.length}`);
    lines.push(metaParts.join(' · '), '');
    lines.push(`**${L.name}:** ________________________ &nbsp;&nbsp; **${L.date}:** ____/____/______ &nbsp;&nbsp; **${L.score}:** _____`, '', '---', '');

    questions.forEach((q, idx) => {
      lines.push(`**${idx + 1}.** ${q.prompt} _(${q.label})_`);
      if (Array.isArray(q.choices)) {
        lines.push('');
        q.choices.forEach((c) => lines.push(`- **${c.label})** ${c.value}`));
      }
      lines.push('');
    });

    if (includeAnswers) {
      lines.push('---', '', `## ${L.answerKey}`, '');
      questions.forEach((q, idx) => {
        const ans = q.correctChoice ? `**${q.correctChoice}) ${q.answer}**` : `**${q.answer}**`;
        lines.push(`${idx + 1}. ${ans}`);
        if (includeSteps && Array.isArray(q.steps)) {
          q.steps.forEach((step) => lines.push(`   - ${step}`));
        }
      });
      lines.push('');
    }
    return lines.join('\n');
  }

  // Print-ready standalone HTML (A4 friendly, zero external dependencies)
  const metaBadges = [];
  if (meta.grade !== undefined) metaBadges.push(`${L.grade}: ${escapeHtml(meta.grade)}`);
  if (meta.difficulty !== undefined) metaBadges.push(`${L.difficulty}: ${escapeHtml(meta.difficulty)}/3`);
  if (meta.seed !== undefined) metaBadges.push(`${L.seed}: ${escapeHtml(meta.seed)}`);
  metaBadges.push(`${L.questions}: ${questions.length}`);

  const questionsHtml = questions
    .map((q, idx) => {
      const choicesHtml = Array.isArray(q.choices)
        ? `<ul class="choices">${q.choices
            .map((c) => `<li><span class="choice-letter">${escapeHtml(c.label)}</span><span>${escapeHtml(c.value)}</span></li>`)
            .join('')}</ul>`
        : '<div class="work-space" aria-hidden="true"></div>';
      return `<li class="question-item">
        <div class="question-head">
          <span class="q-num">${idx + 1}.</span>
          <span class="q-prompt">${escapeHtml(q.prompt)}</span>
          <span class="q-tag">${escapeHtml(q.label)}</span>
        </div>
        ${choicesHtml}
      </li>`;
    })
    .join('\n');

  const answerKeyHtml = includeAnswers
    ? `<section class="answer-key${separateAnswerKey ? ' page-break' : ''}">
        <h2>${escapeHtml(L.answerKey)}</h2>
        <ol class="answers-list">
          ${questions
            .map((q, idx) => {
              const prefix = q.correctChoice ? `<strong>${escapeHtml(q.correctChoice)})</strong> ` : '';
              const stepsHtml =
                includeSteps && Array.isArray(q.steps)
                  ? `<ul class="steps">${q.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>`
                  : '';
              return `<li class="answer-item">
                <div class="answer-line"><span class="a-num">${idx + 1}.</span> ${prefix}<strong>${escapeHtml(q.answer)}</strong> <span class="q-tag">${escapeHtml(q.label)}</span></div>
                ${stepsHtml}
              </li>`;
            })
            .join('\n')}
        </ol>
      </section>`
    : '';

  return `<!DOCTYPE html>
<html lang="${escapeHtml(lang)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(heading)}</title>
  <style>
    :root { --ink: #18222f; --muted: #5b6777; --line: #dcd6ca; --paper: #faf8f4; --accent: #1d635b; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 32px 20px; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: var(--ink); background: var(--paper); line-height: 1.55; }
    .sheet { max-width: 820px; margin: 0 auto; background: #fff; padding: 36px 40px; border: 1px solid var(--line); border-radius: 10px; }
    header { border-bottom: 2px solid var(--ink); padding-bottom: 14px; margin-bottom: 20px; }
    h1 { margin: 0 0 8px; font-size: 1.45rem; letter-spacing: -0.02em; }
    .meta { font-size: 0.88rem; color: var(--muted); display: flex; flex-wrap: wrap; gap: 14px; }
    .student-bar { display: grid; grid-template-columns: 2fr 1fr 0.8fr; gap: 16px; margin-top: 14px; padding-top: 12px; border-top: 1px dashed var(--line); font-size: 0.9rem; }
    .student-field { border-bottom: 1px solid var(--ink); padding-bottom: 2px; color: var(--muted); }
    .questions-list { list-style: none; padding: 0; margin: 0; display: grid; gap: 18px; }
    .question-item { padding: 12px 14px; border: 1px solid var(--line); border-radius: 8px; break-inside: avoid; }
    .question-head { display: flex; align-items: baseline; gap: 8px; }
    .q-num { font-weight: 700; color: var(--accent); min-width: 24px; }
    .q-prompt { flex: 1; font-size: 1rem; }
    .q-tag { font-size: 0.75rem; color: var(--muted); border: 1px solid var(--line); border-radius: 999px; padding: 1px 8px; white-space: nowrap; }
    .choices { list-style: none; padding: 0; margin: 12px 0 0 28px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 18px; }
    .choices li { display: flex; align-items: center; gap: 8px; font-size: 0.95rem; }
    .choice-letter { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border: 1.5px solid var(--ink); border-radius: 50%; font-size: 0.8rem; font-weight: 700; }
    .work-space { height: 52px; }
    .answer-key { margin-top: 32px; padding-top: 20px; border-top: 2px solid var(--ink); }
    .answer-key h2 { margin: 0 0 14px; font-size: 1.2rem; color: var(--accent); }
    .answers-list { list-style: none; padding: 0; margin: 0; display: grid; gap: 10px; }
    .answer-item { padding: 8px 12px; background: #f8f7f3; border-radius: 6px; break-inside: avoid; }
    .a-num { font-weight: 700; color: var(--accent); }
    .steps { margin: 6px 0 0 20px; padding: 0; font-size: 0.9rem; color: var(--muted); }
    @media print {
      body { background: #fff; padding: 0; }
      .sheet { border: none; border-radius: 0; padding: 0; max-width: none; }
      .page-break { page-break-before: always; break-before: page; border-top: none; margin-top: 0; padding-top: 0; }
      .answer-item { background: transparent; border: 1px solid #ddd; }
    }
  </style>
</head>
<body>
  <main class="sheet">
    <header>
      <h1>${escapeHtml(heading)}</h1>
      <div class="meta">${metaBadges.map((b) => `<span>${b}</span>`).join('')}</div>
      <div class="student-bar">
        <div class="student-field">${escapeHtml(L.name)}:</div>
        <div class="student-field">${escapeHtml(L.date)}:</div>
        <div class="student-field">${escapeHtml(L.score)}:</div>
      </div>
    </header>
    <ol class="questions-list">
      ${questionsHtml}
    </ol>
    ${answerKeyHtml}
  </main>
</body>
</html>
`;
}
