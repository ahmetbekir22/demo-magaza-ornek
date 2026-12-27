"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { CATEGORY_LABELS } from "@/lib/catalog";
import { CATEGORY_SLUGS } from "@/lib/types";
import { listHref } from "@/lib/urls";

export function CategoryNav() {
  const onList = usePathname() === "/";
  const current = useSearchParams().get("kategori");

  return (
    <nav aria-label="Kategoriler">
      <ul className="flex gap-8 text-sm font-semibold">
        {CATEGORY_SLUGS.map((slug) => (
          <li key={slug}>
            <Link
              href={listHref({ kategori: slug })}
              aria-current={onList && current === slug ? "page" : undefined}
              className="block border-b-3 border-transparent py-2 hover:border-cobalt aria-[current]:border-cobalt aria-[current]:text-cobalt"
            >
              {CATEGORY_LABELS[slug]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
