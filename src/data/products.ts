import { NO_SIZE } from "@/lib/catalog";
import type { ColorVariant, Product } from "@/lib/types";

/** scripts/generate-images.mts içindeki çizim sırasıyla aynıdır. */
const VIEWS = ["önden", "ikinci açıdan", "yakın plan", "ortamda"];

type ColorInput = {
  slug: string;
  name: string;
  hex: string;
  /** Bedenli üründe [["S", 4], ["M", 0]], bedensiz üründe tek sayı. */
  stock: number | [size: string, stock: number][];
};

function colors(
  productSlug: string,
  productName: string,
  inputs: ColorInput[],
): ColorVariant[] {
  return inputs.map(({ slug, name, hex, stock }) => ({
    slug,
    name,
    hex,
    images: VIEWS.map((view, index) => ({
      src: `/products/${productSlug}/${slug}-${index + 1}.svg`,
      alt: `${productName}, ${name}, ${view}`,
    })),
    sizes:
      typeof stock === "number"
        ? [{ size: NO_SIZE, stock }]
        : stock.map(([size, count]) => ({ size, stock: count })),
  }));
}

/** Dizideki sıra, liste sayfasındaki "önerilen" sırasıdır. */
export const products: Product[] = [
  {
    slug: "keten-gomlek",
    name: "Rahat Kesim Keten Gömlek",
    brand: "Norvela",
    category: "giyim",
    description:
      "Yıkanmış ketenden, omuzdan rahat düşen uzun kollu gömlek. Tek başına ya da tişört üstüne giyilir.",
    features: ["%100 keten", "Rahat kesim", "30 derecede yıkanır"],
    price: 74_990,
    oldPrice: 99_990,
    lowestPrice30Days: 74_990,
    cartDiscountPercent: 10,
    fastDelivery: true,
    colors: colors("keten-gomlek", "Keten gömlek", [
      {
        slug: "lacivert",
        name: "Lacivert",
        hex: "#23355b",
        stock: [
          ["S", 6],
          ["M", 12],
          ["L", 0],
          ["XL", 4],
        ],
      },
      {
        slug: "beyaz",
        name: "Beyaz",
        hex: "#f4f2ec",
        stock: [
          ["S", 0],
          ["M", 2],
          ["L", 1],
          ["XL", 0],
        ],
      },
      {
        slug: "adacayi",
        name: "Adaçayı",
        hex: "#9caf88",
        stock: [
          ["S", 0],
          ["M", 0],
          ["L", 0],
          ["XL", 0],
        ],
      },
    ]),
  },
  {
    slug: "kanvas-sirt-cantasi",
    name: "Kanvas Sırt Çantası",
    brand: "Tirovan",
    category: "canta",
    description:
      "15 inç dizüstü bölmesi olan, su itici kanvas sırt çantası. Yan ceplerine matara sığar.",
    features: ["18 litre", "Su itici kumaş", "Dolgulu dizüstü bölmesi"],
    price: 129_900,
    oldPrice: 159_900,
    lowestPrice30Days: 119_900,
    cartDiscountPercent: 0,
    fastDelivery: true,
    colors: colors("kanvas-sirt-cantasi", "Kanvas sırt çantası", [
      { slug: "haki", name: "Haki", hex: "#6b6b47", stock: 14 },
      { slug: "siyah", name: "Siyah", hex: "#22252b", stock: 3 },
    ]),
  },
  {
    slug: "gunluk-sneaker",
    name: "Günlük Sneaker",
    brand: "Pelduva",
    category: "ayakkabi",
    description:
      "Hafif tabanlı, bağcıklı günlük ayakkabı. Kalıbı dardır, iki beden arasında kalanlar büyüğünü seçmeli.",
    features: ["Kauçuk taban", "Çıkarılabilir iç taban", "Dar kalıp"],
    price: 164_990,
    oldPrice: 219_990,
    lowestPrice30Days: 164_990,
    cartDiscountPercent: 10,
    fastDelivery: false,
    colors: colors("gunluk-sneaker", "Günlük sneaker", [
      {
        slug: "beyaz",
        name: "Beyaz",
        hex: "#f5f5f3",
        stock: [
          ["38", 5],
          ["39", 7],
          ["40", 0],
          ["41", 9],
          ["42", 3],
          ["43", 1],
        ],
      },
      {
        slug: "gri",
        name: "Gri",
        hex: "#8b9099",
        stock: [
          ["38", 0],
          ["39", 2],
          ["40", 4],
          ["41", 6],
          ["42", 0],
          ["43", 5],
        ],
      },
    ]),
  },
  {
    slug: "seramik-kupa",
    name: "El Yapımı Seramik Kupa",
    brand: "Olmira",
    category: "ev",
    description:
      "Çarkta şekillenen, mat sırlı 300 ml kupa. Her biri elde yapıldığı için tonu biraz değişir.",
    features: ["300 ml", "Bulaşık makinesine uygun", "Mat sır"],
    price: 24_990,
    lowestPrice30Days: 24_990,
    cartDiscountPercent: 0,
    fastDelivery: true,
    colors: colors("seramik-kupa", "Seramik kupa", [
      { slug: "krem", name: "Krem", hex: "#e8dcc4", stock: 40 },
      { slug: "mavi", name: "Mavi", hex: "#5b7fa6", stock: 22 },
      { slug: "kiremit", name: "Kiremit", hex: "#b5593c", stock: 0 },
    ]),
  },
  {
    slug: "omuz-cantasi",
    name: "Mini Omuz Çantası",
    brand: "Tirovan",
    category: "canta",
    description:
      "Telefon, cüzdan ve anahtar için küçük omuz çantası. Askısının boyu ayarlanır.",
    features: ["Ayarlanabilir askı", "Mıknatıslı kapak", "Suni deri"],
    price: 89_990,
    oldPrice: 119_990,
    lowestPrice30Days: 89_990,
    cartDiscountPercent: 10,
    fastDelivery: false,
    colors: colors("omuz-cantasi", "Omuz çantası", [
      { slug: "bordo", name: "Bordo", hex: "#6d2233", stock: 3 },
      { slug: "siyah", name: "Siyah", hex: "#22252b", stock: 11 },
    ]),
  },
  {
    slug: "triko-kazak",
    name: "Balıkçı Yaka Triko Kazak",
    brand: "Norvela",
    category: "giyim",
    description:
      "Yumuşak pamuk karışımlı, orta kalınlıkta balıkçı yaka kazak. Mont içine rahat sığar.",
    features: [
      "%60 pamuk, %40 akrilik",
      "Normal kesim",
      "Ters çevirerek yıkanır",
    ],
    price: 84_990,
    lowestPrice30Days: 79_990,
    cartDiscountPercent: 0,
    fastDelivery: false,
    colors: colors("triko-kazak", "Triko kazak", [
      {
        slug: "hardal",
        name: "Hardal",
        hex: "#c9962f",
        stock: [
          ["S", 8],
          ["M", 10],
          ["L", 6],
        ],
      },
      {
        slug: "antrasit",
        name: "Antrasit",
        hex: "#3d434b",
        stock: [
          ["S", 1],
          ["M", 0],
          ["L", 2],
        ],
      },
    ]),
  },
  {
    slug: "celik-termos",
    name: "Çelik Termos 500 ml",
    brand: "Olmira",
    category: "ev",
    description:
      "Çift cidarlı paslanmaz çelik termos. Sıcağı 8, soğuğu 16 saat korur.",
    features: ["500 ml", "Çift cidarlı çelik", "Sızdırmaz kapak"],
    price: 59_990,
    oldPrice: 69_990,
    lowestPrice30Days: 59_990,
    cartDiscountPercent: 10,
    fastDelivery: true,
    colors: colors("celik-termos", "Çelik termos", [
      { slug: "yesil", name: "Yeşil", hex: "#3f6b54", stock: 0 },
      { slug: "gri", name: "Gri", hex: "#8b9099", stock: 0 },
    ]),
  },
  {
    slug: "pamuklu-tisort",
    name: "Pamuklu Basic Tişört",
    brand: "Norvela",
    category: "giyim",
    description:
      "Kalın dokulu penye kumaştan, bisiklet yaka tişört. Yıkandıkça formunu korur.",
    features: ["%100 pamuk", "Bisiklet yaka", "Normal kesim"],
    price: 34_990,
    oldPrice: 44_990,
    lowestPrice30Days: 32_990,
    cartDiscountPercent: 10,
    fastDelivery: true,
    colors: colors("pamuklu-tisort", "Pamuklu tişört", [
      {
        slug: "siyah",
        name: "Siyah",
        hex: "#22252b",
        stock: [
          ["S", 15],
          ["M", 20],
          ["L", 18],
          ["XL", 7],
        ],
      },
      {
        slug: "kiremit",
        name: "Kiremit",
        hex: "#b5593c",
        stock: [
          ["S", 4],
          ["M", 0],
          ["L", 3],
          ["XL", 2],
        ],
      },
    ]),
  },
];
