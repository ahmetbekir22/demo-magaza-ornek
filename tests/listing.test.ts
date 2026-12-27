import { describe, expect, it } from "vitest";
import { imageIndexAt } from "@/lib/gallery";
import { parseListQuery, parseReviewFilter } from "@/lib/schemas";
import { changeParams, listHref, productHref } from "@/lib/urls";

describe("liste adresi", () => {
  it("bozuk parametreyi yok sayar, geçerliyi korur", () => {
    expect(
      parseListQuery({ ara: " çanta ", kategori: "yok", sirala: "puan" }),
    ).toEqual({ ara: "çanta", kategori: undefined, sirala: "puan" });
    expect(parseListQuery({ ara: ["a", "b"], kategori: "" })).toEqual({});
  });

  it("boş ve varsayılan değerleri adrese yazmaz", () => {
    expect(listHref({ sirala: "onerilen" })).toBe("/");
    expect(listHref({ ara: "mavi kupa", kategori: "ev", sirala: "puan" })).toBe(
      "/?ara=mavi+kupa&kategori=ev&sirala=puan",
    );
  });

  it("detay adresine seçimi ekler", () => {
    expect(productHref("a")).toBe("/urun/a");
    expect(productHref("a", { color: "mavi", size: "M" })).toBe(
      "/urun/a?renk=mavi&beden=M",
    );
  });
});

describe("imageIndexAt", () => {
  it("genişliği görsel sayısına böler ve sınırda kalır", () => {
    const at = (x: number) => imageIndexAt(x, 200, 4);
    expect([at(0), at(49), at(50), at(199), at(200), at(-5)]).toEqual([
      0, 0, 1, 3, 3, 0,
    ]);
    expect(imageIndexAt(10, 0, 4)).toBe(0);
  });
});

describe("detay sayfası adresi", () => {
  it("yalnızca verilen parametreleri değiştirir", () => {
    expect(
      changeParams("?renk=mavi&beden=M&puan=5", {
        renk: "gri",
        beden: undefined,
      }),
    ).toBe("renk=gri&puan=5");
  });

  it("yorum filtresinde bozuk değeri yok sayar", () => {
    expect(parseReviewFilter({ puan: "5", sirala: "puan-artan" })).toEqual({
      rating: 5,
      sort: "puan-artan",
    });
    expect(parseReviewFilter({ puan: "9", sirala: "x" })).toEqual({});
    expect(parseReviewFilter({ puan: ["1", "2"] })).toEqual({});
    expect(parseReviewFilter({})).toEqual({});
  });
});
