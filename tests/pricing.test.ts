import { describe, expect, it } from "vitest";
import {
  cartUnitPrice,
  discountPercent,
  formatPrice,
  isLowestIn30Days,
} from "@/lib/pricing";

describe("pricing", () => {
  it("kuruşu Türkçe biçimde yazar", () => {
    expect(formatPrice(6_990)).toBe("69,90 TL");
    expect(formatPrice(129_900)).toBe("1.299,00 TL");
  });

  it("sepet fiyatını tam sayı kuruşta tutar", () => {
    expect(cartUnitPrice({ price: 74_990, cartDiscountPercent: 10 })).toBe(
      67_491,
    );
    expect(cartUnitPrice({ price: 999, cartDiscountPercent: 10 })).toBe(899);
    expect(cartUnitPrice({ price: 999, cartDiscountPercent: 0 })).toBe(999);
  });

  it("indirim yüzdesini aşağı yuvarlar, indirim yoksa 0 verir", () => {
    expect(discountPercent({ price: 6_670, oldPrice: 10_000 })).toBe(33);
    expect(discountPercent({ price: 10_000 })).toBe(0);
    expect(discountPercent({ price: 10_000, oldPrice: 9_000 })).toBe(0);
  });

  it("30 günün en düşüğünü yalnızca doğruysa söyler", () => {
    expect(isLowestIn30Days({ price: 100, lowestPrice30Days: 100 })).toBe(true);
    expect(isLowestIn30Days({ price: 101, lowestPrice30Days: 100 })).toBe(
      false,
    );
  });
});
