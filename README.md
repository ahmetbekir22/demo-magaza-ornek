# Demo Mağaza

Ürün kartı ve ürün detay sayfasına odaklanan küçük bir mağaza demosu. Next.js, React ve TypeScript ile yazıldı.

**Canlı link:** https://demo-magaza-ornek.vercel.app

![Liste sayfası](docs/ekran/liste.png)

## 30 saniyede bakılacaklar

1. **Ürün kartı:** Fareyi gömlek görselinde soldan sağa gezdirin, dört açı sırayla değişir. Beyaz rengi seçin; görsel, stok ve link birlikte değişir. "Sepete ekle"ye basınca beden seçimi kartın içinde açılır.
2. **Detay sayfası:** Gömleğe tıklayın, renk ve beden seçin; seçim adres çubuğuna yazılır. Aşağı inince sabit sepete ekle çubuğu gelir.
3. **Stok sınırı:** Bordo omuz çantasından dört kez ekleyin. Stokta 3 adet olduğu için dördüncüsü reddedilir.

## Özellikler

### Ürün kartı
- Fare, dokunma ve ok tuşlarıyla görsel değiştirme, kaçıncı görsel olduğunu gösteren çizgi
- Görseli, stoğu ve detay linkini değiştiren renk seçenekleri
- Favori butonu ve Favorilerim sayfası
- Puan ve yorum sayısı
- Eski fiyat, indirim oranı, son 30 günün en düşük fiyatı, sepette indirim
- "Hızlı teslimat", "Son 3 ürün" ve "Tükendi" durumları
- Kart içinde beden seçimiyle hızlı sepete ekleme

### Ürün detay sayfası
- Küçük görselli galeri, fareyle büyütme, tam ekran
- URL'de tutulan renk ve beden: `/urun/keten-gomlek?renk=lacivert&beden=M`
- Şehre göre tahmini teslimat ve "bugün kargoda" için geri sayım
- Puan dağılımı, yıldıza göre filtre, sıralama ve "daha fazla göster" ile yorumlar
- Sabit sepete ekle çubuğu ve benzer ürünler

### Destekleyen parçalar
- Türkçe karaktere duyarsız arama, kategori filtresi ve sıralama; hepsi URL'de
- Adet, indirim ve kargo hesabıyla sepet
- `/api-docs` adresinde denenebilir API dokümanı, `/api/openapi.json` adresinde OpenAPI 3.1 tanımı

| Detay sayfası | Sepet |
|---|---|
| ![Detay sayfası](docs/ekran/detay.png) | ![Sepet](docs/ekran/sepet.png) |

| Mobil liste | Mobil detay | Mobil sepet |
|---|---|---|
| ![Mobil liste](docs/ekran/mobil-liste.png) | ![Mobil detay](docs/ekran/mobil-detay.png) | ![Mobil sepet](docs/ekran/mobil-sepet.png) |

## Kurulum

Node.js 22 veya 24 gerekir.

```bash
npm install
npm run dev
```

Site `http://localhost:3000` adresinde açılır. Ortam değişkeni veya veritabanı gerekmez.

| Komut | İş |
|---|---|
| `npm run typecheck` | Tip kontrolü |
| `npm test` | Testler |
| `npm run build` | Üretim derlemesi |
| `npm start` | Derlenen sürümü çalıştırır |

npm 10.9.2 kurulumda `edgesOut` hatası verirse `npx npm@11 install` kullanın.

## Mimari

```
src/app/          sayfalar ve api/ uçları
src/components/   arayüz
src/data/         demo kataloğu ve yorumlar
src/lib/          saf iş mantığı, doğrulama şemaları
tests/            iş mantığı ve API testleri
scripts/          ürün görsellerini üreten betik
```

- **Fiyat ve stok hep sunucudan okunur.** Çerezde yalnızca SKU ve adet durur. Tutarlar kuruş cinsinden tam sayıdır.
- **Paylaşılabilir durum URL'dedir.** Filtre, renk ve beden için ayrı bir istemci durumu tutulmaz.
- **İş kuralları saf fonksiyondur.** Sepet, stok ve teslimat hesabı React'ten bağımsızdır ve doğrudan test edilir.
- **Şemalar tek yerdedir.** İsteği doğrulayan Zod şemaları API dokümanını da üretir.

## API

| Uç | İş |
|---|---|
| `GET /api/products` | Arama, filtre, sıralama |
| `GET /api/products/[slug]/reviews` | Yorumlar: `puan`, `sirala`, `sayfa` |
| `GET /api/delivery` | Teslimat tahmini: `sehir`, `urun` |
| `GET, POST, PATCH /api/cart` | Oku, adede ekle, adedi belirle (0 siler) |
| `PUT /api/favorites` | Favoriye ekle veya çıkar |

Hatalar `{ "error": "Türkçe mesaj" }` gövdesiyle döner: geçersiz istek 400, bulunamayan kayıt 404, stok yetersizliği 409.

## Bilinen sınırlar

- Üyelik ve ödeme yoktur.
- Sepet ve favoriler tarayıcı çerezindedir, cihazlar arasında taşınmaz.
- Stok demo verisidir, siparişle azalmaz.
- Teslimat hesabı pazar gününü atlar, resmî tatilleri hesaba katmaz.

## Görseller ve içerik

Ürün görselleri bu proje için çizilmiş SVG'lerdir; `node scripts/generate-images.mts` ile üretilir, dış kaynak kullanılmamıştır. Yazı tipi Poppins'tir (SIL Open Font License). Ürünler, markalar ve yorumlar kurgusaldır.
