"use client";

import { useEffect, useRef, useState } from "react";
import {
  CITIES,
  CITY_SLUGS,
  type CitySlug,
  type DeliveryEstimate,
  formatDay,
  formatRemaining,
} from "@/lib/delivery";
import { fetchDelivery } from "@/lib/shop-client";

export function DeliveryEstimator({
  slug,
  fastDelivery,
  initialCity,
  initialEstimate,
}: {
  slug: string;
  fastDelivery: boolean;
  initialCity: CitySlug;
  initialEstimate: DeliveryEstimate;
}) {
  const [city, setCity] = useState(initialCity);
  const [estimate, setEstimate] = useState(initialEstimate);
  const [status, setStatus] = useState<"ready" | "loading" | "error">("ready");
  const request = useRef<AbortController>(null);

  useEffect(() => () => request.current?.abort(), []);

  async function load(nextCity: CitySlug) {
    // Şehir art arda değişirse yalnızca son isteğin cevabı kullanılır.
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setCity(nextCity);
    setStatus("loading");
    try {
      const next = await fetchDelivery(slug, nextCity, controller.signal);
      if (controller.signal.aborted) return;
      setEstimate(next);
      setStatus("ready");
    } catch {
      if (!controller.signal.aborted) setStatus("error");
    }
  }

  return (
    <section
      aria-labelledby="teslimat"
      className="rounded-2xl border border-line/70 p-4 shadow-card text-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="teslimat" className="font-semibold">
          Teslimat
          {fastDelivery && (
            <span className="ml-2 text-sm text-saving">Hızlı teslimat</span>
          )}
        </h2>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted">Şehir</span>
          <select
            value={city}
            onChange={(event) => {
              const next = CITY_SLUGS.find(
                (item) => item === event.target.value,
              );
              if (next) void load(next);
            }}
            className="h-11 rounded-full border border-line bg-white pr-9 pl-4 font-semibold"
          >
            {CITY_SLUGS.map((item) => (
              <option key={item} value={item}>
                {CITIES[item].name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {status === "error" ? (
        <p role="alert" className="mt-3 text-sm">
          Teslimat tarihi alınamadı.{" "}
          <button
            type="button"
            onClick={() => load(city)}
            className="font-semibold text-accent underline"
          >
            Tekrar dene
          </button>
        </p>
      ) : (
        <div
          aria-busy={status === "loading"}
          className={status === "loading" ? "opacity-50" : ""}
        >
          <p role="status" className="mt-3">
            Tahmini teslimat:{" "}
            <strong>
              {status === "loading"
                ? "hesaplanıyor"
                : formatDay(estimate.deliveryDate)}
            </strong>
          </p>
          <ShippingNote
            // Yeni tahmin gelince geri sayım baştan kurulur.
            key={`${estimate.shipDate}-${estimate.msUntilCutoff}`}
            estimate={estimate}
            onCutoff={() => load(city)}
          />
        </div>
      )}
    </section>
  );
}

function ShippingNote({
  estimate,
  onCutoff,
}: {
  estimate: DeliveryEstimate;
  onCutoff: () => void;
}) {
  const { msUntilCutoff } = estimate;
  const [remaining, setRemaining] = useState(msUntilCutoff);
  const handleCutoff = useRef(onCutoff);

  useEffect(() => {
    handleCutoff.current = onCutoff;
  });

  useEffect(() => {
    if (msUntilCutoff === null) return;
    // Kalan süreyi sunucu verir; cihazın saati yanlış olsa da sayım doğru kalır.
    const startedAt = performance.now();
    const timer = setInterval(() => {
      const left = msUntilCutoff - (performance.now() - startedAt);
      if (left > 0) {
        setRemaining(left);
      } else {
        clearInterval(timer);
        handleCutoff.current();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [msUntilCutoff]);

  if (remaining === null) {
    return (
      <p className="mt-1 text-sm text-muted">
        {formatDay(estimate.shipDate)} günü kargoya verilir.
      </p>
    );
  }
  return (
    <p className="mt-1 text-sm">
      <span className="font-semibold text-saving">
        {formatRemaining(remaining)}
      </span>{" "}
      içinde sipariş verirsen bugün kargoda.
    </p>
  );
}
