/** Aynı istek iki kez gelse de sonuç değişmez. */
export function setFavorite(
  favorites: string[],
  slug: string,
  favorite: boolean,
): string[] {
  const others = favorites.filter((item) => item !== slug);
  return favorite ? [...others, slug] : others;
}

/** Sunucudan gelen listeye bu ziyarette yapılan değişiklikleri işler. */
export function applyFavoriteChanges(
  favorites: string[],
  changes: Iterable<[slug: string, favorite: boolean]>,
): string[] {
  let result = favorites;
  for (const [slug, favorite] of changes) {
    if (favorite !== result.includes(slug)) {
      result = setFavorite(result, slug, favorite);
    }
  }
  return result;
}
