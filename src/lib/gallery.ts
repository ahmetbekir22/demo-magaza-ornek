/** Fare görselin neresindeyse o sıradaki görsel: genişlik görsel sayısına bölünür. */
export function imageIndexAt(
  offsetX: number,
  width: number,
  imageCount: number,
): number {
  if (width <= 0 || imageCount <= 0) return 0;
  const index = Math.floor((offsetX / width) * imageCount);
  return Math.min(imageCount - 1, Math.max(0, index));
}
