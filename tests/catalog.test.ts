import { describe, expect, it } from "vitest";
import {
  buildSku,
  countByCategory,
  findVariant,
  isSoldOut,
  normalizeText,
  parseSku,
  queryProducts,
  resolveSelection,
  similarProducts,
  stockStatus,
} from "@/lib/catalog";
import { makeProduct, makeSimpleProduct } from "./fixtures";

const noRating = (_slug: string): number => 0;

describe("SKU", () => {
  it("kurulur ve geri çözülür", () => {
    const parts = { slug: "keten-gomlek", color: "mavi", size: "M" };
    expect(buildSku(parts)).toBe("keten-gomlek--mavi--M");
    expect(parseSku("keten-gomlek--mavi--M")).toEqual(parts);
  });

  it.each(["", "gomlek", "gomlek--mavi", "a--b--c--d", "--mavi--M"])(
    "bozuk değeri reddeder: %j",
    (sku) => expect(parseSku(sku)).toBeNull(),
  );

  it("katalogda olmayan varyantı bulmaz", () => {
    const products = [makeProduct()];
    expect(findVariant(products, "gomlek--mavi--M")?.size.stock).toBe(50);
    expect(findVariant(products, "gomlek--mavi--XXL")).toBeNull();
    expect(findVariant(products, "gomlek--pembe--M")).toBeNull();
  });
});

describe("stok durumu", () => {
  it("3 ve altını az stok sayar", () => {
    expect(stockStatus(4)).toEqual({ kind: "in_stock" });
    expect(stockStatus(3)).toEqual({ kind: "low_stock", left: 3 });
    expect(stockStatus(0)).toEqual({ kind: "sold_out" });
  });

  it("ürün ancak bütün renkleri bitince tükenir", () => {
    expect(isSoldOut(makeProduct())).toBe(false);
    expect(isSoldOut(makeSimpleProduct("a", 100, 0))).toBe(true);
  });
});

describe("resolveSelection", () => {
  it("stoktaki bedeni seçer, tükenen veya bilinmeyen bedeni seçmez", () => {
    const product = makeProduct();
    expect(resolveSelection(product, { size: "M" }).size?.size).toBe("M");
    expect(resolveSelection(product, { size: "L" }).size).toBeNull();
    expect(resolveSelection(product, { size: "yok" }).size).toBeNull();
    expect(resolveSelection(product, {}).size).toBeNull();
  });

  it("bilinmeyen renkte stokta olan ilk renge düşer", () => {
    const [mavi] = makeProduct().colors;
    if (!mavi) throw new Error("renk yok");
    const empty = {
      ...mavi,
      slug: "kirmizi",
      sizes: [{ size: "S", stock: 0 }],
    };
    const product = makeProduct({ colors: [empty, mavi] });
    expect(resolveSelection(product, { color: "yok" }).color.slug).toBe("mavi");
    expect(resolveSelection(product, { color: "kirmizi" }).color.slug).toBe(
      "kirmizi",
    );
  });

  it("bedensiz üründe std kendiliğinden seçilir", () => {
    const product = makeSimpleProduct("kupa", 100);
    expect(resolveSelection(product, {}).size?.size).toBe("std");
  });
});

describe("arama ve sıralama", () => {
  const products = [
    makeSimpleProduct("sirt", 300, 5, {
      name: "Sırt Çantası",
      category: "canta",
    }),
    makeSimpleProduct("kupa", 100, 5, { name: "IŞIKLI Kupa", category: "ev" }),
    makeSimpleProduct("bere", 200, 5, { name: "Yün Bere", category: "giyim" }),
  ];
  const slugs = (
    query: Parameters<typeof queryProducts>[1],
    rating = noRating,
  ) => queryProducts(products, query, rating).map((product) => product.slug);

  it("Türkçe harfleri ve büyük harfi sadeleştirir", () => {
    expect(normalizeText("  ÇĞIİÖŞÜ çğıiöşü ")).toBe("cgiiosu cgiiosu");
  });

  it.each(["canta", "çanta", "ÇANTA", "CANTASI", "mavi canta"])(
    "%j çantayı bulur",
    (search) => expect(slugs({ search })).toEqual(["sirt"]),
  );

  it("I ve ı farkına takılmaz", () => {
    expect(slugs({ search: "isikli" })).toEqual(["kupa"]);
    expect(slugs({ search: "ışıklı" })).toEqual(["kupa"]);
  });

  it("kelimelerin hepsini arar, boş aramada hepsini verir", () => {
    expect(slugs({ search: "yun canta" })).toEqual([]);
    expect(slugs({ search: "  " })).toHaveLength(3);
  });

  it("kategori sayılarını aramaya göre verir", () => {
    expect(countByCategory(products)).toEqual({
      total: 3,
      giyim: 1,
      canta: 1,
      ayakkabi: 0,
      ev: 1,
    });
    expect(countByCategory(products, "canta")).toMatchObject({
      total: 1,
      canta: 1,
      ev: 0,
    });
  });

  it("kategoriye göre süzer", () => {
    expect(slugs({ category: "ev" })).toEqual(["kupa"]);
  });

  it("sıralar ve kaynak diziyi bozmaz", () => {
    expect(slugs({ sort: "fiyat-artan" })).toEqual(["kupa", "bere", "sirt"]);
    expect(slugs({ sort: "fiyat-azalan" })).toEqual(["sirt", "bere", "kupa"]);
    expect(
      slugs({ sort: "puan" }, (slug) => (slug === "bere" ? 5 : 1)),
    ).toEqual(["bere", "sirt", "kupa"]);
    expect(slugs({})).toEqual(["sirt", "kupa", "bere"]);
  });
});

describe("similarProducts", () => {
  it("aynı kategoriyi öne alır, kendisini ve tükeneni göstermez", () => {
    const current = makeSimpleProduct("a", 100, 5, { category: "ev" });
    const list = [
      current,
      makeSimpleProduct("b", 100, 5, { category: "giyim" }),
      makeSimpleProduct("c", 100, 5, { category: "ev" }),
      makeSimpleProduct("d", 100, 0, { category: "ev" }),
    ];
    expect(similarProducts(list, current).map((item) => item.slug)).toEqual([
      "c",
      "b",
    ]);
  });
});
