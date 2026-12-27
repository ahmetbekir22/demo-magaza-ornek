const TIME_ZONE = "Europe/Istanbul";
const CUTOFF_HOUR = 16;
const DAY_MS = 86_400_000;

export const CITY_SLUGS = [
  "istanbul",
  "ankara",
  "izmir",
  "bursa",
  "antalya",
  "trabzon",
  "diyarbakir",
  "van",
] as const;
export type CitySlug = (typeof CITY_SLUGS)[number];

/** Kargoya verildikten sonra kaç iş günü sürdüğü (demo değerleri). */
export const CITIES: Record<CitySlug, { name: string; transitDays: number }> = {
  istanbul: { name: "İstanbul", transitDays: 1 },
  ankara: { name: "Ankara", transitDays: 2 },
  izmir: { name: "İzmir", transitDays: 2 },
  bursa: { name: "Bursa", transitDays: 2 },
  antalya: { name: "Antalya", transitDays: 3 },
  trabzon: { name: "Trabzon", transitDays: 3 },
  diyarbakir: { name: "Diyarbakır", transitDays: 4 },
  van: { name: "Van", transitDays: 4 },
};

export type DeliveryEstimate = {
  shipsToday: boolean;
  /** "Bugün kargoda" için kalan süre. Bugün çıkmıyorsa null. */
  msUntilCutoff: number | null;
  /** YYYY-MM-DD */
  shipDate: string;
  /** YYYY-MM-DD */
  deliveryDate: string;
};

const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  hourCycle: "h23",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  second: "numeric",
});

/** Sunucunun saat dilimi ne olursa olsun İstanbul'daki takvim günü ve saat. */
function istanbulTime(now: Date): { day: number; msOfDay: number } {
  const parts = clock.formatToParts(now);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);

  return {
    // Gün hesabı için takvim günü UTC gece yarısı olarak tutulur.
    day: Date.UTC(read("year"), read("month") - 1, read("day")),
    msOfDay:
      ((read("hour") * 60 + read("minute")) * 60 + read("second")) * 1000,
  };
}

function isBusinessDay(day: number): boolean {
  return new Date(day).getUTCDay() !== 0;
}

/** Verilen günden sonraki n'inci iş günü. Pazar sayılmaz. */
function addBusinessDays(day: number, count: number): number {
  let result = day;
  for (let left = count; left > 0;) {
    result += DAY_MS;
    if (isBusinessDay(result)) left -= 1;
  }
  return result;
}

function toIsoDate(day: number): string {
  return new Date(day).toISOString().slice(0, 10);
}

export function estimateDelivery(input: {
  now: Date;
  city: CitySlug;
  fastDelivery: boolean;
}): DeliveryEstimate {
  const { day, msOfDay } = istanbulTime(input.now);
  const cutoff = CUTOFF_HOUR * 3_600_000;
  const shipsToday = isBusinessDay(day) && msOfDay < cutoff;
  const shipDay = shipsToday ? day : addBusinessDays(day, 1);

  // Hızlı teslimat yolda geçen süreyi bir gün kısaltır, en az bir gün kalır.
  const transitDays = Math.max(
    1,
    CITIES[input.city].transitDays - (input.fastDelivery ? 1 : 0),
  );

  return {
    shipsToday,
    msUntilCutoff: shipsToday ? cutoff - msOfDay : null,
    shipDate: toIsoDate(shipDay),
    deliveryDate: toIsoDate(addBusinessDays(shipDay, transitDays)),
  };
}

const dayFormatter = new Intl.DateTimeFormat("tr-TR", {
  timeZone: "UTC",
  day: "numeric",
  month: "long",
  weekday: "long",
});

/** "2026-12-29" -> "29 Aralık Salı" */
export function formatDay(isoDate: string): string {
  return dayFormatter.format(new Date(isoDate));
}

/** Kargo saatine kalan süre: "2 saat 14 dakika" */
export function formatRemaining(ms: number): string {
  const totalMinutes = Math.floor(ms / 60_000);
  if (totalMinutes < 1) return "1 dakikadan az";
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return [hours > 0 && `${hours} saat`, minutes > 0 && `${minutes} dakika`]
    .filter(Boolean)
    .join(" ");
}
