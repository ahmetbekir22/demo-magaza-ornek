import { describe, expect, it } from "vitest";
import {
  type CitySlug,
  estimateDelivery,
  formatDay,
  formatRemaining,
} from "@/lib/delivery";

// 2026-12-21 pazartesi, 2026-12-26 cumartesi, 2026-12-27 pazar.
const at = (
  isoWithOffset: string,
  city: CitySlug = "istanbul",
  fastDelivery = false,
) => estimateDelivery({ now: new Date(isoWithOffset), city, fastDelivery });

describe("estimateDelivery", () => {
  it("16:00'dan önce bugün kargolar ve kalan süreyi verir", () => {
    expect(at("2026-12-21T14:30:00+03:00")).toEqual({
      shipsToday: true,
      msUntilCutoff: 90 * 60_000,
      shipDate: "2026-12-21",
      deliveryDate: "2026-12-22",
    });
  });

  it("sınır tam 16:00'dadır", () => {
    expect(at("2026-12-21T15:59:59+03:00")).toMatchObject({
      shipsToday: true,
      msUntilCutoff: 1000,
    });
    expect(at("2026-12-21T16:00:00+03:00")).toMatchObject({
      shipsToday: false,
      msUntilCutoff: null,
      shipDate: "2026-12-22",
    });
  });

  it("cumartesi 16:00'dan sonra ve pazar günü pazartesi kargolar", () => {
    for (const now of [
      "2026-12-26T17:00:00+03:00",
      "2026-12-27T10:00:00+03:00",
    ]) {
      expect(at(now)).toMatchObject({
        shipsToday: false,
        shipDate: "2026-12-28",
        deliveryDate: "2026-12-29",
      });
    }
  });

  it("pazar gününü teslimat süresine saymaz", () => {
    expect(at("2026-12-26T10:00:00+03:00").deliveryDate).toBe("2026-12-28");
    expect(at("2026-12-25T10:00:00+03:00", "ankara").deliveryDate).toBe(
      "2026-12-28",
    );
  });

  it("günü sunucuya göre değil İstanbul'a göre belirler", () => {
    // UTC'de pazar 21:30, İstanbul'da pazartesi 00:30.
    expect(at("2026-12-27T21:30:00Z")).toMatchObject({
      shipsToday: true,
      shipDate: "2026-12-28",
    });
  });

  it("hızlı teslimat bir gün kazandırır ama bir günün altına inmez", () => {
    const monday = "2026-12-21T10:00:00+03:00";
    expect(at(monday, "van", false).deliveryDate).toBe("2026-12-25");
    expect(at(monday, "van", true).deliveryDate).toBe("2026-12-24");
    expect(at(monday, "istanbul", true).deliveryDate).toBe("2026-12-22");
  });
});

describe("teslimat metinleri", () => {
  it("günü Türkçe yazar", () => {
    expect(formatDay("2026-12-29")).toBe("29 Aralık Salı");
  });

  it("kalan süreyi dakikaya indirir", () => {
    expect(formatRemaining(2 * 3_600_000 + 14 * 60_000 + 59_000)).toBe(
      "2 saat 14 dakika",
    );
    expect(formatRemaining(3_600_000)).toBe("1 saat");
    expect(formatRemaining(5 * 60_000)).toBe("5 dakika");
    expect(formatRemaining(59_999)).toBe("1 dakikadan az");
  });
});
