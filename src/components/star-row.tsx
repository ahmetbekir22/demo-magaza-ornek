import { StarIcon } from "@/components/icons";

const STARS = [1, 2, 3, 4, 5];

/** Sarı sıra, gri sıranın üstünde puan kadar açılır; 4,3 gibi değerler de görünür. */
export function StarRow({ value }: { value: number }) {
  return (
    <span aria-hidden="true" className="relative inline-flex shrink-0">
      <span className="flex text-ink/15">
        {STARS.map((star) => (
          <StarIcon key={star} className="size-4 shrink-0" />
        ))}
      </span>
      <span
        className="absolute inset-y-0 left-0 flex overflow-hidden text-star"
        style={{ width: `${(value / 5) * 100}%` }}
      >
        {STARS.map((star) => (
          <StarIcon key={star} className="size-4 shrink-0" />
        ))}
      </span>
    </span>
  );
}
