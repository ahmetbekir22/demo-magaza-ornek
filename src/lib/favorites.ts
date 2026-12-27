/** Aynı istek iki kez gelse de sonuç değişmez. */
export function setFavorite(
  favorites: string[],
  slug: string,
  favorite: boolean,
): string[] {
  const others = favorites.filter((item) => item !== slug);
  return favorite ? [...others, slug] : others;
}
