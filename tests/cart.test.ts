import { describe, expect, it } from "vitest";
import {
  addToCart,
  quantityLimitMessage,
  setQuantity,
  summarizeCart,
} from "@/lib/cart";
import { makeProduct, makeSimpleProduct } from "./fixtures";

const products = [makeProduct()];
const S = "gomlek--mavi--S"; // stok 2
const M = "gomlek--mavi--M"; // stok 50
const L = "gomlek--mavi--L"; // tükendi

describe("addToCart", () => {
  it("yeni satır açar, var olan satırın adedini artırır", () => {
    expect(addToCart(products, [], M, 2)).toEqual({
      ok: true,
      items: [{ sku: M, quantity: 2 }],
    });
    expect(addToCart(products, [{ sku: M, quantity: 2 }], M, 3)).toEqual({
      ok: true,
      items: [{ sku: M, quantity: 5 }],
    });
  });

  it("sepettekiyle birlikte stoğu aşan isteği reddeder", () => {
    expect(addToCart(products, [{ sku: S, quantity: 2 }], S, 1)).toEqual({
      ok: false,
      reason: "limit_exceeded",
      max: 2,
    });
  });

  it("stok bol olsa da satırda 10 adedi geçirmez", () => {
    expect(addToCart(products, [], M, 10).ok).toBe(true);
    expect(addToCart(products, [{ sku: M, quantity: 10 }], M, 1)).toEqual({
      ok: false,
      reason: "limit_exceeded",
      max: 10,
    });
  });

  it("tükenen, bilinmeyen ve geçersiz istekleri ayırır", () => {
    expect(addToCart(products, [], L, 1)).toMatchObject({
      reason: "limit_exceeded",
      max: 0,
    });
    expect(addToCart(products, [], "yok--mavi--M", 1)).toMatchObject({
      reason: "not_found",
    });
    for (const quantity of [0, -1, 1.5, Number.NaN]) {
      expect(addToCart(products, [], M, quantity)).toMatchObject({
        reason: "invalid_quantity",
      });
    }
  });
});

describe("setQuantity", () => {
  it("adedi belirler, 0 satırı siler", () => {
    const items = [
      { sku: M, quantity: 2 },
      { sku: S, quantity: 1 },
    ];
    expect(setQuantity(products, items, M, 7)).toEqual({
      ok: true,
      items: [
        { sku: M, quantity: 7 },
        { sku: S, quantity: 1 },
      ],
    });
    expect(setQuantity(products, items, M, 0)).toEqual({
      ok: true,
      items: [{ sku: S, quantity: 1 }],
    });
  });

  it("katalogdan kalkmış ürün de silinebilir", () => {
    expect(setQuantity([], [{ sku: M, quantity: 1 }], M, 0)).toEqual({
      ok: true,
      items: [],
    });
  });
});

describe("summarizeCart", () => {
  const total = (price: number, quantity = 1, cartDiscountPercent = 0) =>
    summarizeCart(
      [makeSimpleProduct("x", price, 50, { cartDiscountPercent })],
      [{ sku: "x--mavi--std", quantity }],
    );

  it("750 TL altında kargo ekler, tam 750 TL'de almaz", () => {
    expect(total(74_999)).toMatchObject({
      shipping: 6_990,
      total: 81_989,
      remainingForFreeShipping: 1,
    });
    expect(total(75_000)).toMatchObject({
      shipping: 0,
      total: 75_000,
      remainingForFreeShipping: 0,
    });
  });

  it("kargo sınırına indirimden sonraki tutarla bakar", () => {
    expect(total(80_000, 1, 10)).toMatchObject({
      subtotal: 80_000,
      discount: 8_000,
      shipping: 6_990,
      total: 78_990,
    });
  });

  it("satır toplamı, yuvarlanmış birim fiyatın adet katıdır", () => {
    const summary = total(999, 3, 10);
    expect(summary.lines[0]).toMatchObject({
      unitPrice: 899,
      lineSubtotal: 2_997,
      lineTotal: 2_697,
    });
    expect(summary.itemCount).toBe(3);
  });

  it("boş sepette kargo yazmaz", () => {
    expect(summarizeCart(products, [])).toMatchObject({
      shipping: 0,
      total: 0,
      itemCount: 0,
    });
  });

  it("eskimiş çerezi katalogla düzeltir", () => {
    const summary = summarizeCart(products, [
      { sku: S, quantity: 9 },
      { sku: L, quantity: 1 },
      { sku: "yok--mavi--M", quantity: 1 },
    ]);
    expect(summary.lines.map((line) => [line.sku, line.quantity])).toEqual([
      [S, 2],
    ]);
  });
});

describe("quantityLimitMessage", () => {
  it("tükendi, stok ve satır sınırını ayırır", () => {
    expect(quantityLimitMessage(0)).toBe("Bu ürün tükendi.");
    expect(quantityLimitMessage(3)).toContain("yalnızca 3");
    expect(quantityLimitMessage(10)).toContain("en fazla 10");
  });
});
