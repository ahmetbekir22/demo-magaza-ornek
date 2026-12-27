import { describe, expect, it } from "vitest";
import { products } from "@/data/products";
import { MAX_PER_LINE } from "@/lib/cart";
import { buildSku } from "@/lib/catalog";
import {
  parseCart,
  parseFavorites,
  serializeCart,
  serializeFavorites,
} from "@/lib/cookie-format";

describe("çerez biçimi", () => {
  it("katalogdaki bütün SKU'lar gidip gelir ve 4 KB'a sığar", () => {
    const items = products.flatMap((product) =>
      product.colors.flatMap((color) =>
        color.sizes.map(({ size }) => ({
          sku: buildSku({ slug: product.slug, color: color.slug, size }),
          quantity: MAX_PER_LINE,
        })),
      ),
    );
    const value = serializeCart(items);
    expect(parseCart(value)).toEqual(items);
    expect(encodeURIComponent(value)).toBe(value);
    expect(value.length).toBeLessThan(3_800);
  });

  it("bozuk parçaları atlar", () => {
    expect(parseCart(undefined)).toEqual([]);
    expect(
      parseCart('[{"sku":1}]~a--b--c.0~a--b--c.-1~a--b--c~a--b--c.2'),
    ).toEqual([{ sku: "a--b--c", quantity: 2 }]);
  });

  it("favorilerde tekrarı ve bozuk değeri atar", () => {
    expect(parseFavorites("a~b~a~<x>~")).toEqual(["a", "b"]);
    expect(parseFavorites(serializeFavorites(["a", "b"]))).toEqual(["a", "b"]);
    expect(parseFavorites("")).toEqual([]);
  });
});
