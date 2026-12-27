import { StarRow } from "./star-row";

const formatter = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 1 });

export function RatingLine({
  rating,
}: {
  rating: { average: number; count: number };
}) {
  if (rating.count === 0) {
    return <p className="text-xs leading-4 text-muted">Henüz yorum yok</p>;
  }
  return (
    <p className="flex items-center gap-1 text-xs leading-4">
      <span className="sr-only">5 üzerinden</span>
      <span className="font-bold">{formatter.format(rating.average)}</span>
      <StarRow value={rating.average} />
      <span className="text-muted">
        ({rating.count}
        <span className="sr-only"> yorum</span>)
      </span>
    </p>
  );
}
