import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { products } from "@/data/products";
import { reviews } from "@/data/reviews";
import {
  buildSku,
  colorStock,
  findVariant,
  isSoldOut,
  stockStatus,
} from "@/lib/catalog";

describe("demo kataloğu", () => {
  it("8 ürün vardır ve slug'lar benzersizdir", () => {
    expect(products).toHaveLength(8);
    expect(new Set(products.map((product) => product.slug)).size).toBe(8);
  });

  it.each(products)("$slug tutarlıdır", (product) => {
    for (const amount of [
      product.price,
      product.lowestPrice30Days,
      product.oldPrice ?? 1,
    ]) {
      expect(Number.isInteger(amount) && amount > 0).toBe(true);
    }
    expect(product.lowestPrice30Days).toBeLessThanOrEqual(product.price);
    if (product.oldPrice !== undefined) {
      expect(product.oldPrice).toBeGreaterThan(product.price);
    }
    for (const color of product.colors) {
      expect(color.images.length).toBeGreaterThan(1);
      expect(
        color.images.filter(({ src }) => !existsSync(`public${src}`)),
      ).toEqual([]);
      for (const { size } of color.sizes) {
        const sku = buildSku({ slug: product.slug, color: color.slug, size });
        expect(findVariant(products, sku)?.product.slug).toBe(product.slug);
      }
    }
  });

  it("demoda gösterilecek stok durumlarını içerir", () => {
    const colors = products.flatMap((product) => product.colors);
    expect(products.some(isSoldOut)).toBe(true);
    expect(
      colors.some(
        (color) => stockStatus(colorStock(color)).kind === "low_stock",
      ),
    ).toBe(true);
  });

  it("yorumlar var olan ürünlere aittir", () => {
    const slugs = new Set(products.map((product) => product.slug));
    expect(reviews.filter((review) => !slugs.has(review.productSlug))).toEqual(
      [],
    );
  });
});
