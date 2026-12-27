import type { CartResponse } from "./cart";
import type { CitySlug, DeliveryEstimate } from "./delivery";
import type { ReviewPage, ReviewSort } from "./reviews";
import type { Rating } from "./types";

// Tarayıcıdan API'ye giden istekler.

export type MutationResult<T> =
  { ok: true; data: T } | { ok: false; error: string };

const FALLBACK_ERROR = "Bir sorun oluştu, tekrar dene.";

function readError(body: unknown): string {
  return typeof body === "object" &&
    body !== null &&
    "error" in body &&
    typeof body.error === "string"
    ? body.error
    : FALLBACK_ERROR;
}

async function send<T>(
  method: "GET" | "POST" | "PATCH" | "PUT",
  path: string,
  body?: object,
): Promise<MutationResult<T>> {
  try {
    const response = await fetch(path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    });
    const payload = await response.json();
    return response.ok
      ? { ok: true, data: payload }
      : { ok: false, error: readError(payload) };
  } catch {
    return { ok: false, error: FALLBACK_ERROR };
  }
}

let queue: Promise<unknown> = Promise.resolve();

/**
 * Sepet ve favoriler çerezde durduğu için aynı anda giden iki istek eski
 * çerezi okuyup birbirini ezer. İstekler bu yüzden sırayla gönderilir.
 */
function enqueue<T>(
  task: () => Promise<MutationResult<T>>,
): Promise<MutationResult<T>> {
  const result = queue.then(task);
  queue = result;
  return result;
}

export function addToCartRequest(sku: string, quantity = 1) {
  return enqueue(() =>
    send<CartResponse>("POST", "/api/cart", { sku, quantity }),
  );
}

/** Sıraya girer; önce gönderilmiş değişikliklerin sonucunu da içerir. */
export function readCartRequest() {
  return enqueue(() => send<CartResponse>("GET", "/api/cart"));
}

/** Satırın adedini belirler, 0 siler. */
export function setQuantityRequest(sku: string, quantity: number) {
  return enqueue(() =>
    send<CartResponse>("PATCH", "/api/cart", { sku, quantity }),
  );
}

export function setFavoriteRequest(slug: string, favorite: boolean) {
  return enqueue(() =>
    send<{ favorites: string[] }>("PUT", "/api/favorites", { slug, favorite }),
  );
}

async function getJson<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(path, { signal });
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
}

export function fetchReviews(
  slug: string,
  query: { rating?: Rating; sort: ReviewSort; page: number },
  signal: AbortSignal,
) {
  const params = new URLSearchParams({
    sirala: query.sort,
    sayfa: String(query.page),
  });
  if (query.rating) params.set("puan", String(query.rating));
  return getJson<ReviewPage>(`/api/products/${slug}/reviews?${params}`, signal);
}

export function fetchDelivery(
  slug: string,
  city: CitySlug,
  signal: AbortSignal,
) {
  const params = new URLSearchParams({ sehir: city, urun: slug });
  return getJson<DeliveryEstimate>(`/api/delivery?${params}`, signal);
}
