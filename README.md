# OpenMath TR

Türkçe ve İngilizce matematik alıştırmaları üretmek isteyen öğretmenler, öğrenciler ve geliştiriciler için bağımlılıksız JavaScript kütüphanesi.

**0.1.0 — ilk sürüm.** Açık kaynaklı bir eğitim aracı olarak tasarlandı. 5–8. sınıflara yönelik örnek konu grupları sunar; MEB veya LGS tarafından onaylanmış bir müfredat eşlemesi ya da resmî sınav soru bankası değildir.

## Başlangıç

Node.js 20 veya üstü gereklidir. Harici npm bağımlılığı yoktur.

```sh
npm test
npm run demo -- --grade 6 --count 10 --seed 2357
node src/cli.js --topic probability --difficulty 3 --language en --json
```

Başka bir projenin içinde bu klasörü yerel paket olarak kurabilirsiniz:

```sh
npm install /path/to/OpenMath-TR
```

Npm kayıt sisteminde yayımlanmış olduğu varsayılmamalıdır.

## JavaScript API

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
  grade: 6, count: 10, difficulty: 2, language: 'tr', seed: 2026
});
```

Her soru `topic`, `label`, `difficulty`, `language`, `prompt`, `answer`, `steps` ve `parameters` alanlarını içerir. Kesirli cevaplar sadeleştirilmiş metin olarak, tam sayılar tam sayı metni olarak döner. Geometri cevaplarında ölçü birimi çözüm adımında bulunur.

| Konu | Anahtar |
| --- | --- |
| Kesirlerde toplama | fractions |
| Oran problemleri | ratio |
| Yüzde ve indirim | percent |
| EBOB/EKOK | factors |
| Birinci dereceden denklem | equations |
| Basit olasılık | probability |
| Üslü sayıların çarpımı | exponents |
| Dikdörtgen alanı ve çevresi | geometry |

Zorluk 1–3 aralığındadır. Sayı aralıkları, bazı konularda işlem türü de değişir. Seviyeler pedagojik olarak kalibre edilmiş değildir; sınıfta kullanmadan önce öğretmenin kontrol etmesi önerilir. Aynı tohum, aynı ayarlarla yeniden üretilebilir çalışma kâğıdı verir.

## Katkı

Yeni konu şablonları, Türkçe/İngilizce çeviriler, matematiksel hata düzeltmeleri ve testler memnuniyetle karşılanır. Gerçek öğrenci bilgileri veya telifli sınav soruları eklemeyin. Ayrıntılar: [CONTRIBUTING.md](CONTRIBUTING.md).

## Yol haritası

- Daha fazla özgün problem şablonu ve sınıf seviyesine göre doğrulanmış öğretim kapsamı
- Yazdırılabilir öğrenci çalışma sayfası ve ayrı cevap anahtarı
- Erişilebilir web demosu
- Öğretmen geri bildirimiyle zorluk kalibrasyonu

## Lisans

MIT. [LICENSE](LICENSE). [English documentation](README.en.md).
