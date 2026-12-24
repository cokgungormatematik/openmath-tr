# OpenMath TR

[![Tests](https://github.com/cokgungormatematik/openmath-tr/actions/workflows/test.yml/badge.svg)](https://github.com/cokgungormatematik/openmath-tr/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js >=20](https://img.shields.io/badge/node-%3E%3D20-brightgreen.svg)](package.json)

Türkçe ve İngilizce matematik alıştırmaları üretmek isteyen öğretmenler, öğrenciler ve geliştiriciler için bağımlılıksız, deterministik JavaScript/TypeScript kütüphanesi ve CLI aracı.

**[English Documentation](README.en.md)** · **[Değişiklik Günlüğü](CHANGELOG.md)** · **[Katkıda Bulunma](CONTRIBUTING.md)** · **[Güvenlik](SECURITY.md)**

> **0.1.0 — ilk sürüm.** Açık kaynaklı bir eğitim aracı olarak tasarlandı. 5–8. sınıflara yönelik örnek konu grupları sunar; MEB veya LGS tarafından onaylanmış bir müfredat eşlemesi ya da resmî sınav soru bankası değildir.

## Özellikler

- **Sıfır bağımlılık:** Yalnızca standart Node.js (`>=20`) kullanır; harici npm paketi gerektirmez.
- **İki dilli üretim:** Her soru ve adım adım çözüm hem Türkçe (`tr`) hem İngilizce (`en`) üretilebilir.
- **Tekrarlanabilir çalışma kâğıtları:** Aynı `seed` değeriyle her zaman aynı sorular ve cevap anahtarı elde edilir.
- **TypeScript desteği:** Yerleşik tip tanımları (`src/index.d.ts`) ile gelir.
- **CLI & JSON çıktısı:** Terminalden doğrudan çalışma kâğıdı üretebilir veya `--json` ile başka araçlara aktarabilirsiniz.

## Başlangıç

Node.js 20 veya üstü gereklidir. Harici npm bağımlılığı yoktur.

```sh
git clone https://github.com/cokgungormatematik/openmath-tr.git
cd openmath-tr
npm test
npm run demo -- --grade 6 --count 2 --difficulty 2 --seed 42
node src/cli.js --topic probability --difficulty 3 --language en --json
```

Örnek CLI çıktısı (`node src/cli.js --grade 6 --count 2 --difficulty 2 --seed 42 --language tr`):

```text
1. 55 ve 45 sayılarının EBOB değeri nedir?
2. 4/7 + 4/5 işleminin sonucu nedir?

Cevap anahtarı
1. 5
   55 = 1 × 45 + 10
   45 = 4 × 10 + 5
   10 = 2 × 5 + 0
   EBOB = 5
2. 48/35
   Ortak payda: 35
   20/35 + 28/35 = 48/35
   Sadeleştir: 48/35
```

Başka bir projenin içinde bu klasörü yerel paket olarak kurabilirsiniz:

```sh
npm install /path/to/openmath-tr
```

Npm kayıt sisteminde yayımlanmış olduğu varsayılmamalıdır.

## CLI Seçenekleri

| Seçenek | Açıklama | Varsayılan |
| --- | --- | --- |
| `--grade` | Önerilen sınıf konu havuzu (`5`–`8`) | `6` |
| `--count` | Üretilecek soru sayısı (`1`–`100`) | `10` |
| `--difficulty` | Zorluk seviyesi (`1`–`3`) | `1` |
| `--language` | Çıktı dili (`tr` \| `en`) | `tr` |
| `--seed` | Tekrarlanabilirlik için tam sayı tohum | `1` |
| `--topic` | Belirli bir konu anahtarı (`--grade` havuzunu geçersiz kılar) | — |
| `--json` | Çıktıyı yapılandırılmış JSON olarak yazar | `false` |
| `--help` | Kullanım özetini gösterir | — |

## JavaScript / TypeScript API

```js
import { generateQuestion, generateWorksheet, seededRandom } from 'openmath-tr';

const question = generateQuestion({
  topic: 'fractions',
  difficulty: 2,
  language: 'tr',
  random: seededRandom(42)
});
console.log(question.prompt, question.answer, question.steps);

const worksheet = generateWorksheet({
  grade: 6,
  count: 10,
  difficulty: 2,
  language: 'tr',
  seed: 2026
});
```

Her soru `topic`, `label`, `difficulty`, `language`, `prompt`, `answer`, `steps` ve `parameters` alanlarını içerir. Kesirli cevaplar sadeleştirilmiş metin olarak, tam sayılar tam sayı metni olarak döner. Geometri cevaplarında ölçü birimi çözüm adımında bulunur.

Ek yardımcı fonksiyonlar: `topics`, `topicsForGrade(grade)`, `seededRandom(seed)`, `gcd(a, b)`, `lcm(a, b)`, `fraction(n, d)`, `formatFraction(frac)`.

| Konu | Anahtar | Örnek Sınıf Havuzları |
| --- | --- | --- |
| Kesirlerde toplama | `fractions` | 5, 6, 7 |
| Oran problemleri | `ratio` | 6, 7, 8 |
| Yüzde ve indirim | `percent` | 6, 7 |
| EBOB/EKOK | `factors` | 5, 6, 8 |
| Birinci dereceden denklem | `equations` | 7, 8 |
| Basit olasılık | `probability` | 8 |
| Üslü sayıların çarpımı | `exponents` | 8 |
| Dikdörtgen alanı ve çevresi | `geometry` | 5, 6, 7, 8 |

Zorluk 1–3 aralığındadır. Sayı aralıkları, bazı konularda işlem türü de değişir. Seviyeler pedagojik olarak kalibre edilmiş değildir; sınıfta kullanmadan önce öğretmenin kontrol etmesi önerilir. Aynı tohum, aynı ayarlarla yeniden üretilebilir çalışma kâğıdı verir.

## Katkı ve Topluluk

Yeni konu şablonları, Türkçe/İngilizce çeviriler, matematiksel hata düzeltmeleri ve testler memnuniyetle karşılanır. Gerçek öğrenci bilgileri veya telifli sınav soruları eklemeyin.

- Katkı rehberi: [CONTRIBUTING.md](CONTRIBUTING.md)
- Davranış kuralları: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
- Güvenlik politikası: [SECURITY.md](SECURITY.md)
- Sürüm notları: [CHANGELOG.md](CHANGELOG.md)

## Yol Haritası

- Daha fazla özgün problem şablonu ve sınıf seviyesine göre doğrulanmış öğretim kapsamı
- Yazdırılabilir öğrenci çalışma sayfası ve ayrı cevap anahtarı
- Erişilebilir web demosu
- Öğretmen geri bildirimiyle zorluk kalibrasyonu

## Lisans

MIT — [LICENSE](LICENSE). [English documentation](README.en.md).
