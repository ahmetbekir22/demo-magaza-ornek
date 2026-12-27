"use client";

import Form from "next/form";
import { useSearchParams } from "next/navigation";
import { SearchIcon } from "@/components/icons";

export function SearchBox() {
  const search = useSearchParams().get("ara") ?? "";

  return (
    <Form action="/" role="search" className="relative">
      <input
        // Adres değişince (ör. "Tüm ürünleri göster") kutu da yenilenir.
        key={search}
        type="search"
        name="ara"
        defaultValue={search}
        maxLength={100}
        aria-label="Ürün ara"
        placeholder="Ürün, marka veya renk ara"
        className="h-12 w-full text-ellipsis rounded-full border border-line bg-white pr-12 pl-4 sm:pr-16 sm:pl-5 text-base shadow-card placeholder:text-muted sm:text-sm"
      />
      <button
        type="submit"
        aria-label="Ara"
        className="absolute inset-y-1 right-1 grid w-10 sm:w-12 place-items-center rounded-full bg-accent text-white hover:bg-accent-dark"
      >
        <SearchIcon />
      </button>
    </Form>
  );
}
