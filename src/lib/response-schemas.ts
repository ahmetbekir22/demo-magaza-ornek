import { z } from "zod";
import type { CartResponse } from "./cart";
import { CITY_SLUGS, type DeliveryEstimate } from "./delivery";
import type { ReviewPage, ReviewSummary } from "./reviews";
import type { ProductListItem } from "./shop";
import { CATEGORY_SLUGS } from "./types";

// API'nin döndürdüğü gövdeler. Buradan hem OpenAPI dokümanı üretilir hem de
// testler gerçek yanıtları denetler. "satisfies" şemanın TypeScript tipinden
// ayrışmasını derlemede yakalar; strictObject dokümanda olmayan alanı reddeder.

const money = z.int().min(0).describe("Kuruş");
const isoDate = z.iso.date();

const image = z.strictObject({ src: z.string(), alt: z.string() });

export const productListSchema = z.strictObject({
  items: z.array(
    z.strictObject({
      slug: z.string(),
      name: z.string(),
      brand: z.string(),
      category: z.enum(CATEGORY_SLUGS),
      description: z.string(),
      features: z.array(z.string()),
      price: money,
      oldPrice: money.optional(),
      lowestPrice30Days: money,
      cartDiscountPercent: z.int().min(0).max(100),
      cartPrice: money,
      fastDelivery: z.boolean(),
      colors: z.array(
        z.strictObject({
          slug: z.string(),
          name: z.string(),
          hex: z.string(),
          images: z.array(image),
          sizes: z.array(
            z.strictObject({ size: z.string(), stock: z.int().min(0) }),
          ),
        }),
      ),
      rating: z.strictObject({ average: z.number(), count: z.int() }),
    }),
  ),
  total: z.int(),
}) satisfies z.ZodType<{ items: ProductListItem[]; total: number }>;

const ratingCount = z.int().min(0);

export const reviewListSchema = z.strictObject({
  items: z.array(
    z.strictObject({
      id: z.string(),
      productSlug: z.string(),
      author: z.string(),
      rating: z.literal([1, 2, 3, 4, 5]),
      date: isoDate,
      text: z.string(),
    }),
  ),
  total: z.int(),
  page: z.int(),
  hasMore: z.boolean(),
  summary: z.strictObject({
    count: z.int(),
    average: z.number(),
    distribution: z.strictObject({
      1: ratingCount,
      2: ratingCount,
      3: ratingCount,
      4: ratingCount,
      5: ratingCount,
    }),
  }),
}) satisfies z.ZodType<ReviewPage & { summary: ReviewSummary }>;

export const deliverySchema = z.strictObject({
  city: z.strictObject({ slug: z.enum(CITY_SLUGS), name: z.string() }),
  shipsToday: z.boolean(),
  msUntilCutoff: z
    .number()
    .nullable()
    .describe("Bugünkü kargo saatine kalan süre (ms). Bugün çıkmıyorsa null."),
  shipDate: isoDate,
  deliveryDate: isoDate,
}) satisfies z.ZodType<DeliveryEstimate>;

export const cartSchema = z.strictObject({
  itemCount: z.int(),
  subtotal: money,
  discount: money,
  shipping: money,
  total: money,
  remainingForFreeShipping: money,
  lines: z.array(
    z.strictObject({
      sku: z.string(),
      slug: z.string(),
      name: z.string(),
      brand: z.string(),
      color: z.strictObject({ slug: z.string(), name: z.string() }),
      size: z.string().nullable(),
      image: image.nullable(),
      price: money,
      unitPrice: money,
      quantity: z.int(),
      maxQuantity: z.int(),
      lineSubtotal: money,
      lineTotal: money,
    }),
  ),
}) satisfies z.ZodType<CartResponse>;

export const favoritesSchema = z.strictObject({
  favorites: z.array(z.string()),
});

export const errorSchema = z.strictObject({ error: z.string() });
