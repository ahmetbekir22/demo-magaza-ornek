import { z } from "zod";
import { SORT_OPTIONS } from "./catalog";
import { CITY_SLUGS } from "./delivery";
import { REVIEW_SORT_OPTIONS } from "./reviews";
import { CATEGORY_SLUGS } from "./types";

// URL parametreleri Türkçe, JSON alanları İngilizcedir.

export const productQuerySchema = z.object({
  ara: z
    .string()
    .max(100, "Arama en fazla 100 karakter olabilir.")
    .optional()
    .describe("Ad, marka, kategori ve renkte arar. Türkçe karaktere duyarsız."),
  kategori: z.enum(CATEGORY_SLUGS, "Geçersiz kategori.").optional(),
  sirala: z.enum(SORT_OPTIONS, "Geçersiz sıralama.").optional(),
});

export type ListQuery = z.output<typeof productQuerySchema>;

/** Sayfa, API'den farklı olarak hoşgörülüdür: bozuk parametre yok sayılır. */
export function parseListQuery(
  params: Record<string, string | string[] | undefined>,
): ListQuery {
  const { ara, kategori, sirala } = productQuerySchema.shape;
  return {
    ara: ara.safeParse(params.ara).data?.trim() || undefined,
    kategori: kategori.safeParse(params.kategori).data,
    sirala: sirala.safeParse(params.sirala).data,
  };
}

export const reviewQuerySchema = z.object({
  puan: z.coerce
    .number("Puan 1 ile 5 arasında olmalı.")
    .pipe(z.literal([1, 2, 3, 4, 5], "Puan 1 ile 5 arasında olmalı."))
    .optional(),
  sirala: z.enum(REVIEW_SORT_OPTIONS, "Geçersiz sıralama.").optional(),
  sayfa: z.coerce
    .number("Geçersiz sayfa.")
    .int("Geçersiz sayfa.")
    .min(1, "Geçersiz sayfa.")
    .optional()
    .describe("Sayfa başına 5 yorum"),
});

/** Detay sayfasının adresindeki yorum filtresi. Bozuk değer yok sayılır. */
export function parseReviewFilter(
  params: Record<string, string | string[] | undefined>,
) {
  const { puan, sirala } = reviewQuerySchema.shape;
  return {
    rating: puan.safeParse(params.puan || undefined).data,
    sort: sirala.safeParse(params.sirala).data,
  };
}

export const deliveryQuerySchema = z.object({
  sehir: z.enum(CITY_SLUGS, "Geçerli bir şehir seç."),
  urun: z.string("Ürün belirtilmedi.").describe("Ürünün slug değeri"),
});

const INVALID_BODY = "Geçersiz istek gövdesi.";
const sku = z
  .string("Ürün seçeneği belirtilmedi.")
  .min(1, "Ürün seçeneği belirtilmedi.")
  .describe("slug--renk--beden. Bedensiz üründe beden std.");

export const addToCartSchema = z.object(
  {
    sku,
    quantity: z
      .int("Adet tam sayı olmalı.")
      .min(1, "Adet en az 1 olmalı.")
      .default(1),
  },
  INVALID_BODY,
);

export const setQuantitySchema = z.object(
  {
    sku,
    quantity: z.int("Adet tam sayı olmalı.").min(0, "Adet 0'dan küçük olamaz."),
  },
  INVALID_BODY,
);

export const favoriteSchema = z.object(
  {
    slug: z.string("Ürün belirtilmedi."),
    favorite: z.boolean("Favori durumu belirtilmedi."),
  },
  INVALID_BODY,
);
