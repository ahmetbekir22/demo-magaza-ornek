import type { CategorySlug, ColorVariant, Product, SizeStock } from "./types";

export const NO_SIZE = "std";
const LOW_STOCK_LIMIT = 3;
const SKU_SEPARATOR = "--";

export const CATEGORY_LABELS: Record<CategorySlug, string> = {
  giyim: "Giyim",
  canta: "Çanta",
  ayakkabi: "Ayakkabı",
  ev: "Ev ve Yaşam",
};

// --- SKU ---

export type SkuParts = { slug: string; color: string; size: string };

export function buildSku({ slug, color, size }: SkuParts): string {
  return [slug, color, size].join(SKU_SEPARATOR);
}

export function parseSku(sku: string): SkuParts | null {
  const [slug, color, size, ...rest] = sku.split(SKU_SEPARATOR);
  if (!slug || !color || !size || rest.length > 0) return null;
  return { slug, color, size };
}

export type Variant = {
  sku: string;
  product: Product;
  color: ColorVariant;
  size: SizeStock;
};

export function findProduct(
  products: Product[],
  slug: string,
): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export function findVariant(products: Product[], sku: string): Variant | null {
  const parts = parseSku(sku);
  if (!parts) return null;
  const product = findProduct(products, parts.slug);
  const color = product?.colors.find((item) => item.slug === parts.color);
  const size = color?.sizes.find((item) => item.size === parts.size);
  if (!product || !color || !size) return null;
  return { sku, product, color, size };
}

// --- Stok ---

export function colorStock(color: ColorVariant): number {
  return color.sizes.reduce((total, item) => total + item.stock, 0);
}

export function isSoldOut(product: Pick<Product, "colors">): boolean {
  return product.colors.every((color) => colorStock(color) === 0);
}

export type StockStatus =
  | { kind: "in_stock" }
  | { kind: "low_stock"; left: number }
  | { kind: "sold_out" };

export function stockStatus(stock: number): StockStatus {
  if (stock <= 0) return { kind: "sold_out" };
  if (stock <= LOW_STOCK_LIMIT) return { kind: "low_stock", left: stock };
  return { kind: "in_stock" };
}

export function hasSizes(color: ColorVariant): boolean {
  return color.sizes.some((item) => item.size !== NO_SIZE);
}

// --- Renk ve beden seçimi ---

export type Selection = { color: ColorVariant; size: SizeStock | null };

/**
 * URL'deki ?renk=...&beden=... değerlerini geçerli bir seçime çevirir.
 * Tanınmayan renk yerine stokta olan ilk renk gelir. Tanınmayan veya tükenmiş
 * beden seçilmemiş sayılır. Bedensiz üründe tek seçenek kendiliğinden seçilir.
 */
export function resolveSelection(
  product: Pick<Product, "slug" | "colors">,
  params: { color?: string; size?: string },
): Selection {
  const color =
    product.colors.find((item) => item.slug === params.color) ??
    product.colors.find((item) => colorStock(item) > 0) ??
    product.colors[0];
  if (!color) throw new Error(`Ürünün rengi yok: ${product.slug}`);

  const wantedSize = hasSizes(color) ? params.size : NO_SIZE;
  const size = color.sizes.find(
    (item) => item.size === wantedSize && item.stock > 0,
  );
  return { color, size: size ?? null };
}

// --- Arama, filtre, sıralama ---

const TURKISH_LETTERS: Record<string, string> = {
  ç: "c",
  ğ: "g",
  ı: "i",
  ö: "o",
  ş: "s",
  ü: "u",
};

/** "ÇANTA", "çanta" ve "canta" aynı metne iner. */
export function normalizeText(text: string): string {
  return text
    .normalize("NFC")
    .toLocaleLowerCase("tr-TR")
    .replace(/[çğıöşü]/g, (letter) => TURKISH_LETTERS[letter] ?? letter)
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .trim();
}

export const SORT_OPTIONS = [
  "onerilen",
  "fiyat-artan",
  "fiyat-azalan",
  "puan",
] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

export const SORT_LABELS: Record<SortOption, string> = {
  onerilen: "Önerilen",
  "fiyat-artan": "En düşük fiyat",
  "fiyat-azalan": "En yüksek fiyat",
  puan: "En yüksek puan",
};

export type ProductQuery = {
  search?: string;
  category?: CategorySlug;
  sort?: SortOption;
};

function searchableText(product: Product): string {
  return normalizeText(
    [
      product.name,
      product.brand,
      CATEGORY_LABELS[product.category],
      ...product.colors.map((color) => color.name),
    ].join(" "),
  );
}

function searchProducts(products: Product[], search = ""): Product[] {
  const words = normalizeText(search).split(/\s+/).filter(Boolean);
  return products.filter((product) => {
    const text = searchableText(product);
    return words.every((word) => text.includes(word));
  });
}

/** Filtrede gösterilen sayılar: arama uygulanır, seçili kategori uygulanmaz. */
export function countByCategory(
  products: Product[],
  search?: string,
): Record<CategorySlug | "total", number> {
  const counts = { total: 0, giyim: 0, canta: 0, ayakkabi: 0, ev: 0 };
  for (const product of searchProducts(products, search)) {
    counts.total += 1;
    counts[product.category] += 1;
  }
  return counts;
}

export function queryProducts(
  products: Product[],
  query: ProductQuery,
  averageRating: (slug: string) => number,
): Product[] {
  const matches = searchProducts(products, query.search).filter(
    (product) => !query.category || product.category === query.category,
  );

  switch (query.sort ?? "onerilen") {
    case "fiyat-artan":
      return matches.sort((a, b) => a.price - b.price);
    case "fiyat-azalan":
      return matches.sort((a, b) => b.price - a.price);
    case "puan":
      return matches.sort(
        (a, b) => averageRating(b.slug) - averageRating(a.slug),
      );
    case "onerilen":
      return matches;
  }
}

/** Önce aynı kategoridekiler, sonra diğerleri. Tükenen ürün önerilmez. */
export function similarProducts(
  products: Product[],
  product: Product,
  limit = 4,
): Product[] {
  const others = products.filter(
    (item) => item.slug !== product.slug && !isSoldOut(item),
  );
  return [
    ...others.filter((item) => item.category === product.category),
    ...others.filter((item) => item.category !== product.category),
  ].slice(0, limit);
}
