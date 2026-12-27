import { describe, expect, it } from "vitest";
import { applyFavoriteChanges, setFavorite } from "@/lib/favorites";

describe("setFavorite", () => {
  it("ekler, tekrar eklemez, çıkarır", () => {
    expect(setFavorite(["a"], "b", true)).toEqual(["a", "b"]);
    expect(setFavorite(["a", "b"], "b", true)).toEqual(["a", "b"]);
    expect(setFavorite(["a", "b"], "a", false)).toEqual(["b"]);
  });
});

describe("applyFavoriteChanges", () => {
  it("değişiklikleri sırayla işler", () => {
    const changes = new Map([
      ["a", false],
      ["c", true],
    ]);
    expect(applyFavoriteChanges(["a", "b"], changes)).toEqual(["b", "c"]);
  });

  it("sunucunun zaten bildiği değişiklik sırayı bozmaz", () => {
    const changes = new Map([["a", true]]);
    expect(applyFavoriteChanges(["a", "b"], changes)).toEqual(["a", "b"]);
  });
});
