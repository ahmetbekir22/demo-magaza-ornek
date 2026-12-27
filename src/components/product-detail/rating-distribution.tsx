import { StarIcon } from "@/components/icons";
import type { ReviewSummary } from "@/lib/reviews";
import type { Rating } from "@/lib/types";

const RATINGS: Rating[] = [5, 4, 3, 2, 1];
const averageFormatter = new Intl.NumberFormat("tr-TR", {
  minimumFractionDigits: 1,
});

/** Her satır aynı zamanda filtredir; seçili satıra yeniden basmak filtreyi kaldırır. */
export function RatingDistribution({
  summary,
  selected,
  onSelect,
}: {
  summary: ReviewSummary;
  selected: Rating | undefined;
  onSelect: (rating: Rating | undefined) => void;
}) {
  return (
    <div>
      <p className="flex items-baseline gap-2">
        <span className="text-4xl font-bold tabular-nums">
          {averageFormatter.format(summary.average)}
        </span>
        <span className="text-muted">5 üzerinden, {summary.count} yorum</span>
      </p>
      <ul aria-label="Yıldıza göre filtrele" className="mt-3">
        {RATINGS.map((rating) => {
          const count = summary.distribution[rating];
          return (
            <li key={rating}>
              <button
                type="button"
                disabled={count === 0}
                aria-pressed={selected === rating}
                onClick={() =>
                  onSelect(selected === rating ? undefined : rating)
                }
                className="flex h-10 w-full items-center gap-2 rounded-full px-3 text-sm enabled:hover:bg-mist disabled:text-muted aria-pressed:bg-ink aria-pressed:text-white aria-pressed:hover:bg-ink"
              >
                <span className="w-3 font-semibold tabular-nums">
                  {rating}
                  <span className="sr-only"> yıldız,</span>
                </span>
                <StarIcon className="size-4 text-star" />
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                  <span
                    className="block h-full rounded-full bg-star"
                    style={{ width: `${(count / summary.count) * 100}%` }}
                  />
                </span>
                <span className="w-6 text-right tabular-nums">
                  {count}
                  <span className="sr-only"> yorum</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
