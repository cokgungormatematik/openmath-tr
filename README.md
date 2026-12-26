# OpenMath TR

[![Tests](https://github.com/cokgungormatematik/openmath-tr/actions/workflows/test.yml/badge.svg)](https://github.com/cokgungormatematik/openmath-tr/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js >=20](https://img.shields.io/badge/node-%3E%3D20-brightgreen.svg)](package.json)

Türkçe ve İngilizce matematik alıştırmaları, çoktan seçmeli testler, otomatik puanlama ve A4 yazdırılabilir çalışma kâğıtları üretmek için bağımlılıksız, deterministik JavaScript/TypeScript kütüphanesi, CLI ve web stüdyosu.

**[English Documentation](README.en.md)** · **[Web Stüdyosu (`docs/`)](docs/index.html)** · **[Değişiklik Günlüğü](CHANGELOG.md)** · **[Katkıda Bulunma](CONTRIBUTING.md)** · **[Güvenlik](SECURITY.md)**

> **v0.2.0.** Açık kaynaklı bir eğitim aracı olarak tasarlandı. 5–8. sınıflara yönelik örnek konu grupları sunar; MEB veya LGS tarafından onaylanmış bir müfredat eşlemesi ya da resmî sınav soru bankası değildir.

## Özellikler

- **Sıfır bağımlılık:** Yalnızca standart Node.js (`>=20`) ve modern tarayıcı ES modülleri kullanır.
- **14 matematik konusu, 3 zorluk seviyesi:** Kesirlerde 4 işlem, oran, yüzde/indirim/zam, EBOB/EKOK, denklemler, eşitsizlikler, tam sayılar, kareköklü sayılar, cebirsel ifadeler, üslü sayılar, olasılık, dikdörtgen, üçgen ve çember/daire.
- **Pedagojik çoktan seçmeli şıklar (`A/B/C/D`) & puanlama:** Sık yapılan öğrenci hatalarına dayalı çeldiriciler, esnek cevap doğrulama (`checkAnswer` — kesir, `0,5` virgüllü ondalık, birim, şık harfi) ve konu bazlı başarı analizi (`gradeWorksheet`).
- **Yazdırılabilir çıktı formatları:** A4 baskıya hazır **HTML** (ayrı sayfada cevap anahtarı + Ad/Tarih/Puan başlığı), **Markdown**, düz metin ve **JSON**.
- **Etkileşimli web stüdyosu (`docs/`):** Öğretmen çalışma kâğıdı modu + öğrenci alıştırma modu; GitHub Pages'e doğrudan dağıtılmaya hazır.
- **TypeScript desteği:** Yerleşik tip tanımları ([src/index.d.ts](src/index.d.ts)).

## Başlangıç

Node.js 20 veya üstü gereklidir.

```sh
git clone https://github.com/cokgungormatematik/openmath-tr.git
cd openmath-tr
npm test

# Çoktan seçmeli A4 yazdırılabilir HTML çalışma kâğıdı üret
node src/cli.js --grade 8 --count 10 --difficulty 2 --seed 2026 --choices --format html --out calisma-kagidi.html

# Öğrenci için cevap anahtarsız Markdown üret
node src/cli.js --topic fractions --difficulty 3 --count 6 --format markdown --no-answers

# Tüm 14 konuyu listele
node src/cli.js --list-topics
```

Başka bir projenin içinde bu klasörü yerel paket olarak kurabilirsiniz:

```sh
npm install /path/to/openmath-tr
```

## CLI Seçenekleri

| Seçenek | Açıklama | Varsayılan |
| --- | --- | --- |
| `--grade` | Önerilen sınıf konu havuzu (`5`–`8`) | `6` |
| `--count` | Üretilecek soru sayısı (`1`–`100`) | `10` |
| `--difficulty` | Zorluk seviyesi (`1`–`3`) | `1` |
| `--language` | Çıktı dili (`tr` \| `en`) | `tr` |
| `--seed` | Tekrarlanabilirlik için tam sayı tohum | `1` |
| `--topic` | Belirli bir konu anahtarı (`--grade` havuzunu geçersiz kılar) | — |
| `--choices` | Pedagojik `A/B/C/D` çoktan seçmeli şıkları ekler | `false` |
| `--format` | Çıktı formatı (`text` \| `markdown` \| `html` \| `json`) | `text` |
| `--json` | `--format json` kısayolu | — |
| `--no-answers` | Cevap anahtarını gizler (öğrenci kâğıdı) | `false` |
| `--no-steps` | Cevap anahtarında yalnızca son cevapları gösterir | `false` |
| `--title` | Çalışma kâğıdı için özel başlık | — |
| `--out`, `-o` | Çıktıyı doğrudan dosyaya yazar | stdout |
| `--list-topics` | Tüm konu anahtarlarını ve TR/EN adlarını listeler | — |
| `--version`, `-v` | Sürüm numarasını yazar | — |
| `--help`, `-h` | Kullanım özetini gösterir | — |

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
  language: 'tr',
  seed: 2026,
  includeChoices: true
});

// Yazdırılabilir A4 HTML çalışma kâğıdı
const html = formatWorksheet(worksheet, {
  format: 'html',
  title: '8. Sınıf Haftalık Matematik Alıştırması',
  separateAnswerKey: true,
  meta: { grade: 8, difficulty: 2, seed: 2026 }
});

// Cevap kontrolü ve konu bazlı puanlama
const check = checkAnswer(worksheet[0], '0,5');
const report = gradeWorksheet(worksheet, ['A', 'B', 'C']);
console.log(report.score, report.byTopic);
```

### Desteklenen 14 Konu

| Konu | Anahtar | Örnek Sınıf Havuzları |
| --- | --- | --- |
| Kesirler (4 işlem) | `fractions` | 5, 6, 7 |
| Oran problemleri | `ratio` | 6, 7, 8 |
| Yüzde, zam ve indirim | `percent` | 6, 7 |
| EBOB / EKOK | `factors` | 5, 6, 8 |
| Birinci dereceden denklemler | `equations` | 7, 8 |
| Eşitsizlikler | `inequalities` | 8 |
| Tam sayılar | `integers` | 6, 7 |
| Kareköklü sayılar | `roots` | 8 |
| Cebirsel ifadeler | `algebra` | 6, 7, 8 |
| Basit olasılık | `probability` | 8 |
| Üslü sayılar | `exponents` | 8 |
| Dikdörtgen (alan & çevre) | `geometry` | 5, 6, 7, 8 |
| Üçgenler (açı, alan, Pisagor) | `triangles` | 5, 7, 8 |
| Çember ve daire (`π = 3`) | `circles` | 6, 7 |

Ek yardımcı fonksiyonlar: `topics`, `topicsForGrade(grade)`, `topicLabel(topic, lang)`, `seededRandom(seed)`, `gcd(a, b)`, `lcm(a, b)`, `fraction(n, d)`, `formatFraction(frac)`, `parseRational(raw)`, `generateQuestion(opts)`, `generateChoices(q, random)`.

Zorluk 1–3 aralığındadır. Seviyeler pedagojik olarak kalibre edilmiş değildir; sınıfta kullanmadan önce öğretmenin kontrol etmesi önerilir.

## Etkileşimli Web Stüdyosu (`docs/`)

`docs/` klasöründe sıfır kurulumlu, iki dilli (TR/EN) web arayüzü bulunur:
- **Çalışma Kâğıdı Modu:** Sınıf/konu/zorluk/tohum seçin, tek tıkla **Yazdır / PDF**, **HTML**, **Markdown** veya **JSON** indirin ya da paylaşılabilir tohum bağlantısını kopyalayın.
- **Etkileşimli Alıştırma Modu:** Şıklı veya açık uçlu olarak soruları tarayıcıda çözün, anında puan ve konu bazlı başarı dağılımı görün.
- GitHub deposunda **Settings → Pages → Source: GitHub Actions** seçildiğinde [.github/workflows/pages.yml](.github/workflows/pages.yml) ile otomatik yayınlanır.

`src/` dosyalarında değişiklik yaptığınızda `docs/lib/` modüllerini senkronize etmek için:

```sh
npm run build:web
```

## Katkı ve Topluluk

Yeni konu şablonları, Türkçe/İngilizce çeviriler, matematiksel hata düzeltmeleri ve testler memnuniyetle karşılanır. Gerçek öğrenci bilgileri veya telifli sınav soruları eklemeyin.

- Katkı rehberi: [CONTRIBUTING.md](CONTRIBUTING.md)
- Davranış kuralları: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
- Güvenlik politikası: [SECURITY.md](SECURITY.md)
- Sürüm notları: [CHANGELOG.md](CHANGELOG.md)

## Lisans

MIT — [LICENSE](LICENSE). [English documentation](README.en.md).
