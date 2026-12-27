import { describe, expect, it } from "vitest";
import { queryReviews, summarizeReviews } from "@/lib/reviews";
import type { Rating, Review } from "@/lib/types";

const make = (rating: Rating, date: string): Review => ({
  id: `${rating}-${date}`,
  productSlug: "x",
  author: "A",
  rating,
  date,
  text: "",
});

const reviews = [
  make(5, "2026-01-01"),
  make(2, "2026-01-05"),
  make(5, "2026-01-03"),
  make(4, "2026-01-02"),
  make(1, "2026-01-06"),
  make(5, "2026-01-04"),
];
const ids = (query: Parameters<typeof queryReviews>[1]) =>
  queryReviews(reviews, query).items.map((review) => review.id);

describe("reviews", () => {
  it("ortalama, sayı ve dağılımı hesaplar", () => {
    expect(summarizeReviews(reviews)).toEqual({
      count: 6,
      average: 3.7,
      distribution: { 1: 1, 2: 1, 3: 0, 4: 1, 5: 3 },
    });
    expect(summarizeReviews([])).toMatchObject({ count: 0, average: 0 });
  });

  it("yıldıza göre süzer, yeniden eskiye dizer", () => {
    expect(ids({ rating: 5 })).toEqual([
      "5-2026-01-04",
      "5-2026-01-03",
      "5-2026-01-01",
    ]);
    expect(queryReviews(reviews, { rating: 3 })).toMatchObject({
      items: [],
      total: 0,
      hasMore: false,
    });
  });

  it("puana göre sıralar", () => {
    expect(ids({ sort: "puan-artan" })[0]).toBe("1-2026-01-06");
    expect(ids({ sort: "puan-azalan" })[0]).toBe("5-2026-01-04");
  });

  it("sayfalar ve devamı olup olmadığını söyler", () => {
    expect(queryReviews(reviews, {})).toMatchObject({
      total: 6,
      hasMore: true,
    });
    expect(queryReviews(reviews, {}).items).toHaveLength(5);
    const second = queryReviews(reviews, { page: 2 });
    expect(second.items.map((review) => review.id)).toEqual(["5-2026-01-01"]);
    expect(second.hasMore).toBe(false);
  });
});
