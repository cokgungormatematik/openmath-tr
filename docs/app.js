import {
  generateWorksheet,
  formatWorksheet,
  gradeWorksheet,
  topics,
  topicLabel
} from './lib/index.js';

const UI = {
  tr: {
    brandSub: 'Açık kaynaklı matematik çalışma kâğıdı stüdyosu',
    modeWorksheet: 'Çalışma Kâğıdı',
    modePractice: 'Etkileşimli Alıştırma',
    controlsTitle: 'Ayarlar',
    gradeLabel: 'Sınıf Havuzu',
    topicLabel: 'Konu Filtresi',
    allGradeTopics: 'Sınıf havuzundan karışık (tümü)',
    difficultyLabel: 'Zorluk Seviyesi',
    diff1: '1 · Temel',
    diff2: '2 · Orta',
    diff3: '3 · İleri',
    countLabel: 'Soru Sayısı',
    seedLabel: 'Tohum (Seed)',
    randomSeed: 'Yeni',
    choicesLabel: 'Çoktan seçmeli (A/B/C/D)',
    answerKeyLabel: 'Cevap Anahtarı',
    ansSteps: 'Adım adım çözümlü (ayrı sayfa)',
    ansBrief: 'Yalnızca cevaplar',
    ansNone: 'Gizle (öğrenci kâğıdı)',
    customTitleLabel: 'Özel Başlık (İsteğe bağlı)',
    customTitlePlaceholder: 'Örn. 6. Sınıf Haftalık Alıştırma',
    printBtn: 'Yazdır / PDF Kaydet',
    copyLinkBtn: 'Paylaşım Bağlantısını Kopyala',
    copiedLink: 'Paylaşım bağlantısı kopyalandı!',
    downloaded: 'Dosya indirildi.',
    defaultTitle: 'OpenMath TR — Matematik Çalışma Kâğıdı',
    practiceTitle: 'OpenMath TR — Etkileşimli Matematik Alıştırması',
    studentName: 'Ad Soyad:',
    studentDate: 'Tarih:',
    studentScore: 'Puan:',
    gradeBtn: 'Cevapları Kontrol Et',
    resetBtn: 'Cevapları Temizle',
    newPracticeBtn: 'Yeni Alıştırma Üret',
    answerPlaceholder: 'Cevabınızı yazın (örn. 12 veya 3/4)',
    answerKeyHeading: 'Cevap Anahtarı',
    showSteps: 'Adım adım çözümü göster',
    correctLabel: 'Doğru',
    wrongLabel: 'Yanlış',
    blankLabel: 'Boş',
    expectedPrefix: 'Doğru cevap:',
    metaGrade: 'Sınıf',
    metaTopic: 'Konu',
    metaDiff: 'Zorluk',
    metaSeed: 'Tohum',
    metaCount: 'Soru',
    disclaimer:
      'Önerilen sınıf grupları bilgilendirme amaçlıdır; resmî sınav bankası değildir. Sınıfta kullanmadan önce öğretmenin gözden geçirmesi önerilir.'
  },
  en: {
    pageTitle: 'OpenMath TR — Math Worksheet & Practice Studio',
    brandSub: 'Open-source math worksheet & practice studio',
    modeWorksheet: 'Worksheet',
    modePractice: 'Interactive Practice',
    controlsTitle: 'Settings',
    gradeLabel: 'Grade Pool',
    topicLabel: 'Topic Filter',
    allGradeTopics: 'Mixed from grade pool (all)',
    difficultyLabel: 'Difficulty',
    diff1: '1 · Basic',
    diff2: '2 · Mid',
    diff3: '3 · Hard',
    countLabel: 'Question Count',
    seedLabel: 'Seed',
    randomSeed: 'New',
    choicesLabel: 'Multiple choice (A/B/C/D)',
    answerKeyLabel: 'Answer Key',
    ansSteps: 'Worked solutions (separate page)',
    ansBrief: 'Final answers only',
    ansNone: 'Hidden (student sheet)',
    customTitleLabel: 'Custom Title (Optional)',
    customTitlePlaceholder: 'e.g. Grade 6 Weekly Practice',
    printBtn: 'Print / Save PDF',
    copyLinkBtn: 'Copy Shareable Link',
    copiedLink: 'Shareable link copied!',
    downloaded: 'File downloaded.',
    defaultTitle: 'OpenMath TR — Math Practice Worksheet',
    practiceTitle: 'OpenMath TR — Interactive Math Practice',
    studentName: 'Name:',
    studentDate: 'Date:',
    studentScore: 'Score:',
    gradeBtn: 'Check Answers',
    resetBtn: 'Clear Answers',
    newPracticeBtn: 'New Practice Set',
    answerPlaceholder: 'Enter your answer (e.g. 12 or 3/4)',
    answerKeyHeading: 'Answer Key',
    showSteps: 'Show step-by-step solution',
    correctLabel: 'Correct',
    wrongLabel: 'Incorrect',
    blankLabel: 'Unanswered',
    expectedPrefix: 'Correct answer:',
    metaGrade: 'Grade',
    metaTopic: 'Topic',
    metaDiff: 'Difficulty',
    metaSeed: 'Seed',
    metaCount: 'Questions',
    disclaimer:
      'Suggested grade pools are informational and not an official examination bank. Teachers should review generated material before classroom use.'
  }
};

const state = {
  mode: 'worksheet',
  language: 'tr',
  grade: 6,
  topic: '',
  difficulty: 2,
  count: 8,
  seed: 2026,
  includeChoices: true,
  answerMode: 'steps',
  customTitle: '',
  questions: [],
  userAnswers: [],
  grading: null
};

const $ = (id) => document.getElementById(id);

function readUrlState() {
  const params = new URLSearchParams(window.location.search);
  const lang = params.get('lang');
  if (lang === 'tr' || lang === 'en') state.language = lang;
  const mode = params.get('mode');
  if (mode === 'worksheet' || mode === 'practice') state.mode = mode;
  const grade = Number(params.get('grade'));
  if ([5, 6, 7, 8].includes(grade)) state.grade = grade;
  const topic = params.get('topic');
  if (topic && topics.includes(topic)) state.topic = topic;
  const diff = Number(params.get('diff'));
  if ([1, 2, 3].includes(diff)) state.difficulty = diff;
  const count = Number(params.get('count'));
  if (Number.isInteger(count) && count >= 1 && count <= 30) state.count = count;
  const seed = Number(params.get('seed'));
  if (Number.isSafeInteger(seed) && params.has('seed')) state.seed = seed;
  if (params.has('choices')) state.includeChoices = params.get('choices') !== '0';
}

function buildShareUrl() {
  const url = new URL(window.location.href);
  url.search = '';
  url.searchParams.set('mode', state.mode);
  url.searchParams.set('lang', state.language);
  url.searchParams.set('grade', String(state.grade));
  if (state.topic) url.searchParams.set('topic', state.topic);
  url.searchParams.set('diff', String(state.difficulty));
  url.searchParams.set('count', String(state.count));
  url.searchParams.set('seed', String(state.seed));
  url.searchParams.set('choices', state.includeChoices ? '1' : '0');
  return url.toString();
}

function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    el.textContent = '';
  }, 2600);
}

function populateTopicSelect() {
  const select = $('topic-select');
  const dict = UI[state.language];
  select.innerHTML = '';
  const allOpt = document.createElement('option');
  allOpt.value = '';
  allOpt.textContent = dict.allGradeTopics;
  select.appendChild(allOpt);

  for (const key of topics) {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = topicLabel(key, state.language);
    select.appendChild(opt);
  }
  select.value = state.topic;
}

function applyTranslations() {
  const dict = UI[state.language];
  document.documentElement.lang = state.language;
  document.title =
    state.language === 'en'
      ? dict.pageTitle
      : 'OpenMath TR — Matematik Çalışma Kâğıdı ve Alıştırma Stüdyosu';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });
  document.querySelectorAll('[data-grade]').forEach((btn) => {
    const g = btn.dataset.grade;
    btn.textContent = state.language === 'tr' ? `${g}.` : `G${g}`;
  });
  $('title-input').placeholder = dict.customTitlePlaceholder;
  populateTopicSelect();
}

function syncControls() {
  $('mode-worksheet').setAttribute('aria-pressed', String(state.mode === 'worksheet'));
  $('mode-practice').setAttribute('aria-pressed', String(state.mode === 'practice'));
  $('lang-tr').setAttribute('aria-pressed', String(state.language === 'tr'));
  $('lang-en').setAttribute('aria-pressed', String(state.language === 'en'));

  document.querySelectorAll('[data-grade]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.grade) === state.grade));
  });
  document.querySelectorAll('[data-diff]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.diff) === state.difficulty));
  });

  $('count-range').value = String(state.count);
  $('count-value').textContent = String(state.count);
  $('seed-input').value = String(state.seed);
  $('choices-toggle').checked = state.includeChoices;
  $('answer-mode').value = state.answerMode;
  $('title-input').value = state.customTitle;

  const isWorksheet = state.mode === 'worksheet';
  $('answer-mode-wrap').classList.toggle('hidden', !isWorksheet);
  $('title-wrap').classList.toggle('hidden', !isWorksheet);
  $('student-bar').classList.toggle('hidden', !isWorksheet);
  $('practice-actions').classList.toggle('hidden', isWorksheet);
}

function regenerate({ resetAnswers = true } = {}) {
  const seed = Number.isSafeInteger(state.seed) ? state.seed : 1;
  state.questions = generateWorksheet({
    grade: state.grade,
    count: state.count,
    difficulty: state.difficulty,
    language: state.language,
    seed,
    topic: state.topic || undefined,
    includeChoices: state.includeChoices
  });
  if (resetAnswers) {
    state.userAnswers = new Array(state.questions.length).fill('');
    state.grading = null;
  } else if (state.grading) {
    state.grading = gradeWorksheet(state.questions, state.userAnswers);
  }
  renderSheet();
}

function renderScoreBanner() {
  const banner = $('score-banner');
  const dict = UI[state.language];
  if (state.mode !== 'practice' || !state.grading) {
    banner.classList.add('hidden');
    banner.innerHTML = '';
    return;
  }

  const g = state.grading;
  banner.classList.remove('hidden');
  banner.innerHTML = '';

  const top = document.createElement('div');
  top.className = 'score-top';

  const big = document.createElement('div');
  big.className = 'score-big';
  const pctText = state.language === 'tr' ? `%${g.score}` : `${g.score}%`;
  big.textContent = `${g.correct}/${g.total} · ${pctText}`;

  const counts = document.createElement('div');
  counts.className = 'score-counts';
  counts.innerHTML = `
    <span class="c-ok">${dict.correctLabel}: ${g.correct}</span>
    <span class="c-err">${dict.wrongLabel}: ${g.incorrect}</span>
    <span class="c-muted">${dict.blankLabel}: ${g.unanswered}</span>
  `;

  top.append(big, counts);
  banner.appendChild(top);

  const bars = document.createElement('div');
  bars.className = 'topic-bars';
  for (const entry of Object.values(g.byTopic)) {
    const item = document.createElement('div');
    item.className = 'topic-bar-item';

    const head = document.createElement('div');
    head.className = 'topic-bar-head';
    const labelSpan = document.createElement('span');
    labelSpan.textContent = entry.label;
    const valSpan = document.createElement('span');
    const accText = state.language === 'tr' ? `%${entry.accuracy}` : `${entry.accuracy}%`;
    valSpan.textContent = `${entry.correct}/${entry.total} (${accText})`;
    head.append(labelSpan, valSpan);

    const track = document.createElement('div');
    track.className = 'bar-track';
    const fill = document.createElement('div');
    fill.className = 'bar-fill';
    fill.style.width = `${entry.accuracy}%`;
    track.appendChild(fill);

    item.append(head, track);
    bars.appendChild(item);
  }
  banner.appendChild(bars);
}

function renderSheet() {
  const dict = UI[state.language];
  const isWorksheet = state.mode === 'worksheet';

  $('sheet-title').textContent =
    isWorksheet && state.customTitle.trim()
      ? state.customTitle.trim()
      : isWorksheet
        ? dict.defaultTitle
        : dict.practiceTitle;

  const meta = $('sheet-meta');
  meta.innerHTML = '';
  const metaItems = [
    state.topic
      ? `${dict.metaTopic}: ${topicLabel(state.topic, state.language)}`
      : `${dict.metaGrade}: ${state.grade}`,
    `${dict.metaDiff}: ${state.difficulty}/3`,
    `${dict.metaCount}: ${state.questions.length}`
  ];
  for (const text of metaItems) {
    const span = document.createElement('span');
    span.textContent = text;
    meta.appendChild(span);
  }
  const seedSpan = document.createElement('span');
  seedSpan.innerHTML = `${dict.metaSeed}: <code>${state.seed}</code>`;
  meta.appendChild(seedSpan);

  renderScoreBanner();

  const list = $('questions-list');
  list.innerHTML = '';

  state.questions.forEach((q, idx) => {
    const li = document.createElement('li');
    li.className = 'question-card';
    const result = !isWorksheet && state.grading ? state.grading.results[idx] : null;
    if (result && !result.unanswered) {
      li.classList.add(result.correct ? 'is-correct' : 'is-wrong');
    } else if (result && result.unanswered) {
      li.classList.add('is-wrong');
    }

    const head = document.createElement('div');
    head.className = 'question-head';

    const num = document.createElement('span');
    num.className = 'q-num';
    num.textContent = `${idx + 1}.`;

    const prompt = document.createElement('span');
    prompt.className = 'q-prompt';
    prompt.textContent = q.prompt;

    const tag = document.createElement('span');
    tag.className = 'q-tag';
    tag.textContent = q.label;

    head.append(num, prompt, tag);
    li.appendChild(head);

    if (isWorksheet) {
      if (Array.isArray(q.choices)) {
        const ul = document.createElement('ul');
        ul.className = 'choices-grid';
        for (const c of q.choices) {
          const item = document.createElement('li');
          item.className = 'choice-static';
          const badge = document.createElement('span');
          badge.className = 'choice-letter';
          badge.textContent = c.label;
          const val = document.createElement('span');
          val.textContent = c.value;
          item.append(badge, val);
          ul.appendChild(item);
        }
        li.appendChild(ul);
      } else {
        const space = document.createElement('div');
        space.className = 'work-space';
        space.setAttribute('aria-hidden', 'true');
        li.appendChild(space);
      }
    } else {
      // Interactive Practice Mode
      if (Array.isArray(q.choices)) {
        const ul = document.createElement('ul');
        ul.className = 'choices-grid';
        for (const c of q.choices) {
          const item = document.createElement('li');
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'choice-btn';
          const selected = state.userAnswers[idx] === c.label;
          btn.setAttribute('aria-pressed', String(selected));

          if (result) {
            if (c.isCorrect) btn.classList.add('choice-right');
            else if (selected && !c.isCorrect) btn.classList.add('choice-wrong');
          }

          const badge = document.createElement('span');
          badge.className = 'choice-letter';
          badge.textContent = c.label;
          const val = document.createElement('span');
          val.textContent = c.value;
          btn.append(badge, val);

          btn.addEventListener('click', () => {
            state.userAnswers[idx] = c.label;
            state.grading = null;
            renderSheet();
          });

          item.appendChild(btn);
          ul.appendChild(item);
        }
        li.appendChild(ul);
      } else {
        const row = document.createElement('div');
        row.className = 'answer-input-row';
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'input input-mono';
        input.placeholder = dict.answerPlaceholder;
        input.value = state.userAnswers[idx] || '';
        input.setAttribute('aria-label', `${idx + 1}. ${q.prompt}`);
        input.addEventListener('input', (e) => {
          state.userAnswers[idx] = e.target.value;
        });
        row.appendChild(input);
        li.appendChild(row);
      }

      if (result) {
        const fb = document.createElement('div');
        fb.className = 'feedback-line ' + (result.correct ? 'c-ok' : 'c-err');
        const ansDisplay = q.correctChoice ? `${q.correctChoice}) ${q.answer}` : q.answer;
        fb.textContent = result.correct
          ? `✓ ${dict.correctLabel}`
          : `✕ ${result.unanswered ? dict.blankLabel : dict.wrongLabel} — ${dict.expectedPrefix} ${ansDisplay}`;
        li.appendChild(fb);

        const details = document.createElement('details');
        details.className = 'steps-details';
        if (!result.correct) details.open = true;
        const summary = document.createElement('summary');
        summary.textContent = dict.showSteps;
        const stepsUl = document.createElement('ul');
        stepsUl.className = 'steps-list';
        for (const s of q.steps) {
          const stepLi = document.createElement('li');
          stepLi.textContent = s;
          stepsUl.appendChild(stepLi);
        }
        details.append(summary, stepsUl);
        li.appendChild(details);
      }
    }

    list.appendChild(li);
  });

  // Answer key in worksheet mode
  const keySection = $('answer-key');
  if (!isWorksheet || state.answerMode === 'none') {
    keySection.classList.add('hidden');
    keySection.innerHTML = '';
    return;
  }

  keySection.classList.remove('hidden');
  keySection.innerHTML = '';

  const h2 = document.createElement('h2');
  h2.textContent = dict.answerKeyHeading;
  keySection.appendChild(h2);

  const ol = document.createElement('ol');
  ol.className = 'answers-list';
  state.questions.forEach((q, idx) => {
    const item = document.createElement('li');
    item.className = 'answer-item';

    const line = document.createElement('div');
    line.className = 'answer-line';

    const num = document.createElement('span');
    num.className = 'q-num';
    num.textContent = `${idx + 1}.`;

    const ans = document.createElement('strong');
    ans.textContent = q.correctChoice ? `${q.correctChoice}) ${q.answer}` : q.answer;

    const tag = document.createElement('span');
    tag.className = 'q-tag';
    tag.textContent = q.label;

    line.append(num, ans, tag);
    item.appendChild(line);

    if (state.answerMode === 'steps') {
      const stepsUl = document.createElement('ul');
      stepsUl.className = 'steps-list';
      for (const s of q.steps) {
        const sLi = document.createElement('li');
        sLi.textContent = s;
        stepsUl.appendChild(sLi);
      }
      item.appendChild(stepsUl);
    }
    ol.appendChild(item);
  });
  keySection.appendChild(ol);
}

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast(UI[state.language].downloaded);
}

function exportAs(format) {
  const includeAnswers = state.answerMode !== 'none';
  const includeSteps = state.answerMode === 'steps';
  const content = formatWorksheet(state.questions, {
    format,
    language: state.language,
    title: state.customTitle.trim() || undefined,
    includeAnswers,
    includeSteps,
    separateAnswerKey: true,
    meta: {
      grade: state.topic ? undefined : state.grade,
      difficulty: state.difficulty,
      seed: state.seed
    }
  });
  const ext = format === 'markdown' ? 'md' : format;
  const mime =
    format === 'html'
      ? 'text/html;charset=utf-8'
      : format === 'json'
        ? 'application/json;charset=utf-8'
        : 'text/markdown;charset=utf-8';
  const slug = state.topic || `grade-${state.grade}`;
  downloadFile(content, `openmath-tr-${slug}-seed-${state.seed}.${ext}`, mime);
}

function bindEvents() {
  $('mode-worksheet').addEventListener('click', () => {
    state.mode = 'worksheet';
    syncControls();
    renderSheet();
  });
  $('mode-practice').addEventListener('click', () => {
    state.mode = 'practice';
    syncControls();
    renderSheet();
  });

  $('lang-tr').addEventListener('click', () => {
    state.language = 'tr';
    applyTranslations();
    syncControls();
    regenerate({ resetAnswers: false });
  });
  $('lang-en').addEventListener('click', () => {
    state.language = 'en';
    applyTranslations();
    syncControls();
    regenerate({ resetAnswers: false });
  });

  document.querySelectorAll('[data-grade]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.grade = Number(btn.dataset.grade);
      state.topic = '';
      $('topic-select').value = '';
      syncControls();
      regenerate();
    });
  });

  $('topic-select').addEventListener('change', (e) => {
    state.topic = e.target.value;
    regenerate();
  });

  document.querySelectorAll('[data-diff]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.difficulty = Number(btn.dataset.diff);
      syncControls();
      regenerate();
    });
  });

  $('count-range').addEventListener('input', (e) => {
    state.count = Number(e.target.value);
    $('count-value').textContent = String(state.count);
    regenerate();
  });

  $('seed-input').addEventListener('change', (e) => {
    const val = Math.trunc(Number(e.target.value));
    state.seed = Number.isSafeInteger(val) ? val : 1;
    $('seed-input').value = String(state.seed);
    regenerate();
  });

  $('btn-random-seed').addEventListener('click', () => {
    state.seed = Math.floor(Math.random() * 900000) + 100000;
    $('seed-input').value = String(state.seed);
    regenerate();
  });

  $('choices-toggle').addEventListener('change', (e) => {
    state.includeChoices = e.target.checked;
    regenerate();
  });

  $('answer-mode').addEventListener('change', (e) => {
    state.answerMode = e.target.value;
    renderSheet();
  });

  $('title-input').addEventListener('input', (e) => {
    state.customTitle = e.target.value;
    renderSheet();
  });

  $('btn-print').addEventListener('click', () => window.print());
  $('btn-dl-html').addEventListener('click', () => exportAs('html'));
  $('btn-dl-md').addEventListener('click', () => exportAs('markdown'));
  $('btn-dl-json').addEventListener('click', () => exportAs('json'));

  $('btn-copy-link').addEventListener('click', async () => {
    const shareUrl = buildShareUrl();
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast(UI[state.language].copiedLink);
    } catch {
      window.history.replaceState(null, '', shareUrl);
      showToast(UI[state.language].copiedLink);
    }
  });

  $('btn-grade').addEventListener('click', () => {
    state.grading = gradeWorksheet(state.questions, state.userAnswers);
    renderSheet();
    $('score-banner').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  $('btn-reset').addEventListener('click', () => {
    state.userAnswers = new Array(state.questions.length).fill('');
    state.grading = null;
    renderSheet();
  });

  $('btn-new-practice').addEventListener('click', () => {
    state.seed = Math.floor(Math.random() * 900000) + 100000;
    $('seed-input').value = String(state.seed);
    regenerate({ resetAnswers: true });
  });
}

readUrlState();
applyTranslations();
syncControls();
bindEvents();
regenerate();
