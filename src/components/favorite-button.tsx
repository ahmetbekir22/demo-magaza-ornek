"use client";

import { HeartIcon } from "@/components/icons";
import { publishFavorite, useIsFavorite } from "@/components/shop-store";
import { setFavoriteRequest } from "@/lib/shop-client";

export function FavoriteButton({
  slug,
  name,
  initialFavorite,
}: {
  slug: string;
  name: string;
  initialFavorite: boolean;
}) {
  const favorite = useIsFavorite(slug, initialFavorite);

  async function toggle() {
    const next = !favorite;
    // Kalp hemen değişir, sunucu reddederse geri alınır.
    publishFavorite(slug, next);
    const result = await setFavoriteRequest(slug, next);
    if (!result.ok) publishFavorite(slug, !next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={favorite}
      aria-label={`Favori: ${name}`}
      className={`grid size-9 place-items-center rounded-full border border-line bg-white hover:border-ink ${favorite ? "text-deal" : "text-ink"}`}
    >
      <HeartIcon filled={favorite} />
    </button>
  );
}
