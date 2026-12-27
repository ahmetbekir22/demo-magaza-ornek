import Link from "next/link";
import type { CategorySlug } from "@/lib/types";

export type CategoryOption = {
  slug: CategorySlug | undefined;
  label: string;
  count: number;
  href: string;
};

/** Geniş ekrandaki sol sütun. Dar ekranda aynı seçenekler açılır listededir. */
export function CategoryFilter({
  options,
  current,
}: {
  options: CategoryOption[];
  current: CategorySlug | undefined;
}) {
  return (
    <nav aria-label="Kategori filtresi" className="text-sm max-lg:hidden">
      <p className="border-b border-line pb-2 font-bold">Kategori</p>
      <ul className="mt-1">
        {options.map(({ slug, label, count, href }) => (
          <li key={label}>
            <Link
              href={href}
              aria-current={current === slug ? "true" : undefined}
              className="flex justify-between group rounded-full px-3 py-2 hover:bg-mist aria-[current]:bg-ink aria-[current]:font-semibold aria-[current]:text-white"
            >
              {label}
              <span className="font-normal text-muted tabular-nums group-aria-[current]:text-white/80">
                {count}
                <span className="sr-only"> ürün</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
