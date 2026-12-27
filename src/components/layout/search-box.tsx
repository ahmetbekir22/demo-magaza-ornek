"use client";

import Form from "next/form";
import { useSearchParams } from "next/navigation";
import { SearchIcon } from "@/components/icons";

export function SearchBox() {
  const search = useSearchParams().get("ara") ?? "";

  return (
    <Form action="/" role="search" className="flex">
      <input
        // Adres değişince (ör. "Tüm ürünleri göster") kutu da yenilenir.
        key={search}
        type="search"
        name="ara"
        defaultValue={search}
        maxLength={100}
        aria-label="Ürün ara"
        placeholder="Ürün, marka veya renk ara"
        className="h-11 min-w-0 flex-1 rounded-l border border-r-0 border-ink/40 bg-white px-3 text-base placeholder:text-muted sm:text-sm"
      />
      <button
        type="submit"
        aria-label="Ara"
        className="grid h-11 w-13 shrink-0 place-items-center rounded-r bg-cobalt text-white hover:bg-cobalt-dark"
      >
        <SearchIcon />
      </button>
    </Form>
  );
}
