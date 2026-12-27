import type { Rating, Review } from "@/lib/types";

type ReviewRow = [author: string, rating: Rating, date: string, text: string];

/** Yorumlar kurgusaldır. Triko kazağın yorumu yok: "ilk yorum" durumu görünsün diye. */
const rows: Record<string, ReviewRow[]> = {
  "keten-gomlek": [
    [
      "Elif K.",
      5,
      "2026-12-18",
      "Kumaşı ince ama içini göstermiyor. Rengi fotoğraftakiyle aynı geldi.",
    ],
    [
      "Mert A.",
      4,
      "2026-12-11",
      "Kesimi gerçekten rahat, bir beden küçük de alınabilir.",
    ],
    [
      "Selin T.",
      5,
      "2026-12-02",
      "İkinci rengini de aldım. Yıkadıktan sonra daha da yumuşadı.",
    ],
    [
      "Onur D.",
      3,
      "2026-11-27",
      "Gömlek güzel ama çabuk kırışıyor, ketenin huyu bu.",
    ],
    ["Zeynep B.", 5, "2026-11-20", "Dikişleri düzgün, düğmeleri sağlam."],
    [
      "Can Y.",
      4,
      "2026-11-14",
      "Kol boyu bana biraz uzun geldi, kıvırıp giyiyorum.",
    ],
    ["Derya S.", 5, "2026-11-03", "Ofiste de hafta sonu da giyiliyor."],
    [
      "Burak E.",
      2,
      "2026-10-25",
      "L beden beklediğimden bol çıktı, iade ettim.",
    ],
    ["Aslı N.", 5, "2026-10-16", "Hediye aldım, çok beğenildi."],
    ["Kerem U.", 4, "2026-10-08", "Fiyatına göre kumaşı iyi."],
    ["Nazlı G.", 5, "2026-09-29", "Sıcak havada bile terletmedi."],
    ["Tolga P.", 1, "2026-09-17", "Bir düğmesi eksik geldi."],
  ],
  "kanvas-sirt-cantasi": [
    [
      "Ece M.",
      5,
      "2026-12-15",
      "15 inç bilgisayarım rahat sığıyor, omuzları acıtmıyor.",
    ],
    [
      "Hakan V.",
      4,
      "2026-12-04",
      "Yağmurda içi kuru kaldı. Fermuarı biraz sert.",
    ],
    ["Pınar C.", 5, "2026-11-22", "Okul için aldım, her gün kullanıyorum."],
    ["Emre L.", 4, "2026-11-09", "Yan cepleri biraz daha derin olabilirdi."],
    ["İrem Ş.", 5, "2026-10-30", "Haki rengi çok hoş."],
    ["Volkan R.", 3, "2026-10-12", "Güzel çanta ama ön cebi küçük."],
  ],
  "gunluk-sneaker": [
    ["Gizem A.", 4, "2026-12-20", "Bir numara büyük aldım, tam oldu."],
    ["Serkan T.", 5, "2026-12-09", "Bütün gün ayaktayım, tabanı rahat."],
    ["Melis O.", 3, "2026-11-28", "Kalıbı dar, geniş ayaklılar dikkat etsin."],
    ["Arda K.", 5, "2026-11-17", "Beyazı kolay temizleniyor."],
    ["Buse H.", 4, "2026-11-05", "Hafif ve şık, bağcıkları biraz uzun."],
    ["Yusuf İ.", 2, "2026-10-21", "Topuğu ilk hafta vurdu."],
    ["Ceren D.", 5, "2026-10-10", "Aynısından griyi de alacağım."],
  ],
  "seramik-kupa": [
    ["Defne Y.", 5, "2026-12-21", "Eli yakmıyor, tutuşu çok rahat."],
    ["Kaan B.", 5, "2026-12-06", "Sağlam paketlenmişti, kırıksız geldi."],
    ["Sude E.", 4, "2026-11-19", "Tonu fotoğraftan biraz açık ama güzel."],
    [
      "Levent Ö.",
      5,
      "2026-10-28",
      "Dört tane aldım, hepsi küçük farklarla ayrı güzel.",
    ],
  ],
  "omuz-cantasi": [
    [
      "Nehir K.",
      5,
      "2026-12-13",
      "Küçük görünüyor ama ihtiyacım olan her şey sığıyor.",
    ],
    ["Tuğçe A.", 4, "2026-11-30", "Mıknatısı güçlü. Askısı biraz ince."],
    ["Beste M.", 3, "2026-11-11", "Büyük telefonlar zor sığıyor."],
  ],
  "celik-termos": [
    [
      "Oğuz S.",
      5,
      "2026-12-01",
      "Sabah koyduğum çay öğleden sonra hâlâ sıcaktı.",
    ],
    ["Damla F.", 4, "2026-11-15", "Sızdırmıyor, yalnız kapağı biraz büyük."],
    ["Umut Z.", 5, "2026-10-19", "Çantada güvenle taşıyorum."],
  ],
  "pamuklu-tisort": [
    ["Sinem Ç.", 5, "2026-12-16", "Kumaşı kalın, belli olmuyor."],
    ["Barış G.", 4, "2026-12-03", "Beş yıkamadan sonra çekmedi."],
    ["Ayça T.", 4, "2026-11-23", "Kiremit rengi çok canlı."],
    ["Ozan K.", 3, "2026-11-08", "Boyu bana kısa geldi."],
    ["Lale P.", 5, "2026-10-26", "Üç tane aldım, hepsinden memnunum."],
  ],
};

export const reviews: Review[] = Object.entries(rows).flatMap(
  ([productSlug, items]) =>
    items.map(([author, rating, date, text], index) => ({
      id: `${productSlug}-${index + 1}`,
      productSlug,
      author,
      rating,
      date,
      text,
    })),
);
