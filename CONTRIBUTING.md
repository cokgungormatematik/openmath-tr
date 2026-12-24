# Katkıda Bulunma / Contributing

OpenMath TR'ye katkıda bulunmak istediğiniz için teşekkürler! / Thank you for considering contributing to OpenMath TR!

## Geliştirme Ortamı / Local Setup

Node.js 20 veya üstü gereklidir. Harici bağımlılık yoktur. / Requires Node.js 20+. Zero external dependencies.

```sh
git clone https://github.com/cokgungormatematik/openmath-tr.git
cd openmath-tr
npm test
```

## Katkı Adımları / How to Contribute

1. **Sorunu veya fikri tanımlayın / Describe the issue or new template:** Büyük bir değişiklikten önce bir GitHub Issue açarak kapsamı paylaşın.
2. **İki dilde metin ekleyin / Provide both TR and EN strings:** Her yeni konu şablonu hem Türkçe (`tr`) hem İngilizce (`en`) soru metni ve çözüm adımları içermelidir.
3. **Matematiksel doğruluğu ve tekrarlanabilirliği test edin / Test correctness and reproducibility:** Sabit tohumlu (`seededRandom`) testler ekleyerek 1–3 arası tüm zorluk seviyelerini doğrulayın.
4. **Test paketini çalıştırın / Run the test suite:** `npm test` komutunun hatasız geçtiğinden emin olun.
5. **Pull Request açın / Open a Pull Request:** Değişikliğin amacını, örnek çıktıyı ve test sonuçlarını açıklayan bir PR gönderin.

## Yeni Konu Şablonu Eklerken / Adding a New Topic

- `src/index.js` içinde `topics`, `strings` (`tr` ve `en`), `gradeTopics` ve `generateQuestion` güncellenmelidir.
- `src/index.d.ts` içindeki `Topic` tipi güncellenmelidir.
- `test/math.test.js` içine yeni konu için doğrulama eklenmelidir.
- `README.md` ve `README.en.md` içindeki konu listeleri güncellenmelidir.

## Uygun Olmayan Katkılar / Out of Scope

Telifli soru bankalarının kopyalanması, öğrenci kişisel verilerinin paylaşılması ve sırf katkı sayısı artırmak için anlamsız değişiklikler uygun değildir. / Do not copy copyrighted question banks, share student data, or submit low-value changes simply to inflate contribution counts.

## Topluluk ve Güvenlik / Community & Security

- Davranış kuralları / Code of Conduct: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
- Güvenlik bildirimi / Security Policy: [SECURITY.md](SECURITY.md)

