"use client";

import { useEffect, useRef, useState } from "react";
import { StarRow } from "@/components/star-row";
import {
  REVIEW_SORT_LABELS,
  REVIEW_SORT_OPTIONS,
  type ReviewPage,
  type ReviewSort,
  type ReviewSummary,
} from "@/lib/reviews";
import { fetchReviews } from "@/lib/shop-client";
import type { Rating, Review } from "@/lib/types";
import { changeParams } from "@/lib/urls";
import { RatingDistribution } from "./rating-distribution";

type Filter = { rating?: Rating; sort?: ReviewSort };

const dateFormatter = new Intl.DateTimeFormat("tr-TR", {
  timeZone: "UTC",
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** İlk sayfa sunucudan hazır gelir; filtre, sıralama ve devamı API'den alınır. */
export function ReviewSection({
  slug,
  summary,
  initialFilter,
  initialPage,
}: {
  slug: string;
  summary: ReviewSummary;
  initialFilter: Filter;
  initialPage: ReviewPage;
}) {
  const [filter, setFilter] = useState(initialFilter);
  const [list, setList] = useState(initialPage);
  const [status, setStatus] = useState<"ready" | "loading" | "error">("ready");
  const failedPage = useRef(1);
  const request = useRef<AbortController>(null);
  const listElement = useRef<HTMLUListElement>(null);
  const focusIndex = useRef<number | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  // "Daha fazla göster"den sonra klavye odağı ilk yeni yoruma geçer.
  useEffect(() => {
    if (focusIndex.current === null) return;
    const item = listElement.current?.children[focusIndex.current];
    focusIndex.current = null;
    if (item instanceof HTMLElement) item.focus({ preventScroll: true });
  }, [list]);

  async function load(next: Filter, page: number) {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setStatus("loading");
    try {
      const result = await fetchReviews(
        slug,
        { rating: next.rating, sort: next.sort ?? "yeni", page },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      if (page > 1) focusIndex.current = list.items.length;
      setList(
        page === 1
          ? result
          : { ...result, items: [...list.items, ...result.items] },
      );
      setStatus("ready");
    } catch {
      if (controller.signal.aborted) return;
      failedPage.current = page;
      setStatus("error");
    }
  }

  function changeFilter(next: Filter) {
    setFilter(next);
    const search = changeParams(window.location.search, {
      puan: next.rating?.toString(),
      sirala: next.sort === "yeni" ? undefined : next.sort,
    });
    window.history.replaceState(
      null,
      "",
      search ? `?${search}` : window.location.pathname,
    );
    void load(next, 1);
  }

  return (
    <section
      id="yorumlar"
      aria-labelledby="yorumlar-baslik"
      className="mt-10 scroll-mt-4 text-sm"
    >
      <h2 id="yorumlar-baslik" className="text-lg font-bold">
        Yorumlar
      </h2>

      {summary.count === 0 ? (
        <p className="mt-3 text-muted">Bu ürünün henüz yorumu yok.</p>
      ) : (
        <div className="mt-4 grid items-start gap-8 lg:grid-cols-[18rem_1fr] lg:gap-12">
          <RatingDistribution
            summary={summary}
            selected={filter.rating}
            onSelect={(rating) => changeFilter({ ...filter, rating })}
          />

          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p role="status" className="text-sm text-muted">
                {filter.rating
                  ? `${filter.rating} yıldızlı ${list.total} yorum`
                  : `${list.total} yorum`}
              </p>
              <label className="flex items-center gap-2 text-sm">
                <span className="text-muted">Sırala</span>
                <select
                  value={filter.sort ?? "yeni"}
                  onChange={(event) => {
                    const sort = REVIEW_SORT_OPTIONS.find(
                      (option) => option === event.target.value,
                    );
                    if (sort) changeFilter({ ...filter, sort });
                  }}
                  className="h-11 rounded-full border border-line bg-white pr-9 pl-4 font-medium"
                >
                  {REVIEW_SORT_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {REVIEW_SORT_LABELS[option]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {list.items.length === 0 && status === "ready" && (
              <p className="py-8">
                Bu puanda yorum yok.{" "}
                <button
                  type="button"
                  onClick={() => changeFilter({ ...filter, rating: undefined })}
                  className="font-semibold text-accent underline"
                >
                  Bütün yorumları göster
                </button>
              </p>
            )}

            <ul
              ref={listElement}
              aria-busy={status === "loading"}
              className={`divide-y divide-line ${status === "loading" ? "opacity-50" : ""}`}
            >
              {list.items.map((review) => (
                <ReviewItem key={review.id} review={review} />
              ))}
            </ul>

            {status === "error" && (
              <p role="alert" className="py-4">
                Yorumlar yüklenemedi.{" "}
                <button
                  type="button"
                  onClick={() => load(filter, failedPage.current)}
                  className="font-semibold text-accent underline"
                >
                  Tekrar dene
                </button>
              </p>
            )}

            {list.hasMore && status !== "error" && (
              <button
                type="button"
                aria-disabled={status === "loading"}
                onClick={() => {
                  if (status === "ready") void load(filter, list.page + 1);
                }}
                className="mt-4 h-11 w-full rounded-full border border-ink font-semibold hover:bg-mist"
              >
                {status === "loading" ? "Yükleniyor" : "Daha fazla göster"}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function ReviewItem({ review }: { review: Review }) {
  return (
    <li tabIndex={-1} className="py-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span
          role="img"
          aria-label={`5 üzerinden ${review.rating} yıldız`}
          className="flex"
        >
          <StarRow value={review.rating} />
        </span>
        <span className="font-semibold">{review.author}</span>
        <time dateTime={review.date} className="text-muted">
          {dateFormatter.format(new Date(review.date))}
        </time>
      </div>
      <p className="mt-2 max-w-prose">{review.text}</p>
    </li>
  );
}
