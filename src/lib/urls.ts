import type { ListQuery } from "./schemas";

function withQuery(
  path: string,
  params: Record<string, string | undefined>,
): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) query.set(key, value);
  }
  return query.size > 0 ? `${path}?${query}` : path;
}

export function listHref({ ara, kategori, sirala }: ListQuery): string {
  return withQuery("/", {
    ara,
    kategori,
    // Varsayılan sıralama adrese yazılmaz.
    sirala: sirala === "onerilen" ? undefined : sirala,
  });
}

/** Adresteki diğer parametrelere dokunmadan verilenleri yazar, undefined olanı siler. */
export function changeParams(
  search: string,
  changes: Record<string, string | undefined>,
): string {
  const params = new URLSearchParams(search);
  for (const [key, value] of Object.entries(changes)) {
    if (value) params.set(key, value);
    else params.delete(key);
  }
  return params.toString();
}

export function productHref(
  slug: string,
  selection: { color?: string; size?: string } = {},
): string {
  return withQuery(`/urun/${slug}`, {
    renk: selection.color,
    beden: selection.size,
  });
}
