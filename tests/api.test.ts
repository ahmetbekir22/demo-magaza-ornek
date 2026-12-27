import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as unknownApi from "@/app/api/[[...yol]]/route";
import * as cart from "@/app/api/cart/route";
import * as delivery from "@/app/api/delivery/route";
import * as favorites from "@/app/api/favorites/route";
import * as openapi from "@/app/api/openapi.json/route";
import * as productList from "@/app/api/products/route";
import * as productReviews from "@/app/api/products/[slug]/reviews/route";

import { apiEndpoints, endpointFields } from "@/lib/api-docs";
import { apiRoute } from "@/lib/http";
import {
  cartSchema,
  deliverySchema,
  errorSchema,
  favoritesSchema,
  productListSchema,
  reviewListSchema,
} from "@/lib/response-schemas";

// next/headers yalnızca gerçek bir istek içinde çalışır; testte çerezler bellektedir.
const { jar } = vi.hoisted(() => ({ jar: new Map<string, string>() }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = jar.get(name);
      return value === undefined ? undefined : { name, value };
    },
    set: (name: string, value: string) => void jar.set(name, value),
  }),
}));

beforeEach(() => jar.clear());
afterEach(() => vi.useRealTimers());

const get = (path: string) => new Request(`http://test${path}`);
const send = (body: unknown) =>
  new Request("http://test/", { method: "POST", body: JSON.stringify(body) });

async function read(pending: Promise<Response>) {
  const response = await pending;
  return { status: response.status, body: await response.json() };
}

const HATA = { error: expect.any(String) };

describe("GET /api/products", () => {
  it("arar, süzer ve sıralar", async () => {
    const { status, body } = await read(
      productList.GET(get("/api/products?ara=canta&sirala=fiyat-artan")),
    );
    expect(status).toBe(200);
    expect(body.total).toBe(2);
    expect(body.items[0]).toMatchObject({
      slug: "omuz-cantasi",
      cartPrice: 80_991,
      rating: { average: 4, count: 3 },
    });
  });

  it("boş parametreyi yok sayar, geçersizi 400 ile reddeder", async () => {
    expect(
      (await read(productList.GET(get("/?ara=&kategori=")))).body.total,
    ).toBe(8);
    expect(await read(productList.GET(get("/?kategori=yok")))).toEqual({
      status: 400,
      body: { error: "Geçersiz kategori." },
    });
    expect((await read(productList.GET(get("/?sirala=yok")))).status).toBe(400);
  });
});

describe("GET /api/products/[slug]/reviews", () => {
  const reviews = (slug: string, query = "") =>
    read(
      productReviews.GET(get(`/${query}`), {
        params: Promise.resolve({ slug }),
      }),
    );

  it("süzülmüş sayfayı ve süzülmemiş özeti döner", async () => {
    const { body } = await reviews("keten-gomlek", "?puan=5");
    expect(body).toMatchObject({
      total: 6,
      page: 1,
      hasMore: true,
      summary: { count: 12 },
    });
    expect(body.items).toHaveLength(5);
  });

  it("yorumsuz üründe boş liste döner", async () => {
    expect(await reviews("triko-kazak")).toMatchObject({
      status: 200,
      body: { items: [], total: 0, hasMore: false },
    });
  });

  it.each([
    "?puan=6",
    "?puan=abc",
    "?puan=4.5",
    "?sayfa=0",
    "?sayfa=x",
    "?sirala=yok",
  ])("%s için 400", async (query) =>
    expect(await reviews("keten-gomlek", query)).toEqual({
      status: 400,
      body: HATA,
    }),
  );

  it("bilinmeyen ürün için 404", async () => {
    expect(await reviews("yok")).toEqual({ status: 404, body: HATA });
  });
});

describe("GET /api/delivery", () => {
  it("tahmini, ürünün hızlı teslimatına göre verir", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-21T15:00:00+03:00") });
    expect(
      await read(delivery.GET(get("/?sehir=van&urun=keten-gomlek"))),
    ).toEqual({
      status: 200,
      body: {
        city: { slug: "van", name: "Van" },
        shipsToday: true,
        msUntilCutoff: 3_600_000,
        shipDate: "2026-12-21",
        deliveryDate: "2026-12-24",
      },
    });
  });

  it("eksik veya bilinmeyen şehirde 400, bilinmeyen üründe 404", async () => {
    expect((await read(delivery.GET(get("/?urun=keten-gomlek")))).status).toBe(
      400,
    );
    expect(
      (await read(delivery.GET(get("/?sehir=toString&urun=keten-gomlek"))))
        .status,
    ).toBe(400);
    expect((await read(delivery.GET(get("/?sehir=van")))).status).toBe(400);
    expect((await read(delivery.GET(get("/?sehir=van&urun=yok")))).status).toBe(
      404,
    );
  });
});

describe("/api/cart", () => {
  const M = "keten-gomlek--lacivert--M"; // stok 12
  const LAST = "omuz-cantasi--bordo--std"; // stok 3
  const SOLD_OUT = "celik-termos--gri--std";

  it("ekler, adedi belirler, siler", async () => {
    await cart.POST(send({ sku: M }));
    const added = await read(cart.POST(send({ sku: M, quantity: 2 })));
    expect(added).toMatchObject({
      status: 200,
      body: { itemCount: 3, lines: [{ sku: M, size: "M", unitPrice: 67_491 }] },
    });
    expect(
      (await read(cart.PATCH(send({ sku: M, quantity: 1 })))).body.itemCount,
    ).toBe(1);
    expect((await read(cart.GET())).body.itemCount).toBe(1);
    expect(
      (await read(cart.PATCH(send({ sku: M, quantity: 0 })))).body.lines,
    ).toEqual([]);
  });

  it("istemcinin gönderdiği fiyatı dikkate almaz", async () => {
    const { body } = await read(
      cart.POST(send({ sku: LAST, price: 1, unitPrice: 1 })),
    );
    expect(body.lines[0]).toMatchObject({
      price: 89_990,
      unitPrice: 80_991,
      size: null,
    });
  });

  it("stok aşımında 409 döner ve sepeti değiştirmez", async () => {
    await cart.POST(send({ sku: LAST, quantity: 3 }));
    expect(await read(cart.POST(send({ sku: LAST })))).toEqual({
      status: 409,
      body: { error: "Bu üründen stokta yalnızca 3 adet var." },
    });
    expect((await read(cart.GET())).body.itemCount).toBe(3);
    expect(await read(cart.POST(send({ sku: SOLD_OUT })))).toEqual({
      status: 409,
      body: { error: "Bu ürün tükendi." },
    });
    expect(
      (await read(cart.PATCH(send({ sku: M, quantity: 11 })))).body.error,
    ).toContain("10 adet");
  });

  it.each([
    {},
    null,
    [],
    { sku: M, quantity: 0 },
    { sku: M, quantity: 1.5 },
    { sku: M, quantity: "2" },
  ])("geçersiz gövde %j için 400", async (body) => {
    expect(await read(cart.POST(send(body)))).toEqual({
      status: 400,
      body: HATA,
    });
    expect(jar.size).toBe(0);
  });

  it("JSON olmayan gövdede 400, bilinmeyen SKU'da 404", async () => {
    const broken = new Request("http://test/", { method: "POST", body: "{" });
    expect((await read(cart.POST(broken))).status).toBe(400);
    expect((await read(cart.PATCH(send({ sku: M })))).status).toBe(400);
    expect((await read(cart.POST(send({ sku: "yok--a--b" })))).status).toBe(
      404,
    );
  });
});

describe("PUT /api/favorites", () => {
  it("ekler, tekrarında çoğaltmaz, çıkarır", async () => {
    const put = (favorite: boolean) =>
      read(favorites.PUT(send({ slug: "seramik-kupa", favorite })));
    await put(true);
    expect((await put(true)).body).toEqual({ favorites: ["seramik-kupa"] });
    expect((await put(false)).body).toEqual({ favorites: [] });
  });

  it("geçersizde 400, bilinmeyen üründe 404", async () => {
    expect(
      (await read(favorites.PUT(send({ slug: "seramik-kupa" })))).status,
    ).toBe(400);
    expect(
      (await read(favorites.PUT(send({ slug: "yok", favorite: true })))).status,
    ).toBe(404);
  });
});

describe("yanıtlar dokümandaki şemaya uyar", () => {
  const json = async (pending: Promise<Response>) => (await read(pending)).body;

  it("başarılı yanıtlar", async () => {
    productListSchema.parse(await json(productList.GET(get("/"))));
    reviewListSchema.parse(
      await json(
        productReviews.GET(get("/"), {
          params: Promise.resolve({ slug: "keten-gomlek" }),
        }),
      ),
    );
    deliverySchema.parse(
      await json(delivery.GET(get("/?sehir=van&urun=seramik-kupa"))),
    );
    cartSchema.parse(
      await json(cart.POST(send({ sku: "keten-gomlek--lacivert--M" }))),
    );
    cartSchema.parse(
      await json(cart.POST(send({ sku: "seramik-kupa--krem--std" }))),
    );
    favoritesSchema.parse(
      await json(favorites.PUT(send({ slug: "seramik-kupa", favorite: true }))),
    );
  });

  it.each(apiEndpoints)("$method $path örneği", ({ response, query, body }) => {
    response.schema.parse(response.example());
    query?.schema.parse(query.example);
    body?.schema.parse(body.example);
  });
});

describe("OpenAPI", () => {
  it("alanları doğrulama şemasından üretir", async () => {
    const { body } = await read(openapi.GET());
    expect(body.openapi).toBe("3.1.0");
    expect(Object.keys(body.paths["/api/cart"])).toEqual([
      "get",
      "post",
      "patch",
    ]);

    const [reviewsEndpoint] = apiEndpoints.filter(
      ({ id }) => id === "yorumlar",
    );
    if (!reviewsEndpoint) throw new Error("uç yok");
    expect(endpointFields(reviewsEndpoint)).toMatchObject([
      { name: "slug", in: "path", required: true },
      {
        name: "puan",
        in: "query",
        required: false,
        schema: { enum: [1, 2, 3, 4, 5] },
      },
      {
        name: "sirala",
        schema: { enum: ["yeni", "puan-azalan", "puan-artan"] },
      },
      { name: "sayfa", schema: { type: "integer", minimum: 1 } },
    ]);
  });
});

describe("ortak hatalar", () => {
  it("desteklenmeyen metot 405, bilinmeyen adres 404 döner", async () => {
    const response = await cart.DELETE();
    expect(response.status).toBe(405);
    expect(response.headers.get("allow")).toBe("GET, POST, PATCH");
    errorSchema.parse(await response.json());

    const unknown = await read(unknownApi.GET());
    expect(unknown.status).toBe(404);
    errorSchema.parse(unknown.body);
  });

  it("beklenmeyen hata 500 döner ve ayrıntıyı sızdırmaz", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const failing = apiRoute(async () => {
      throw new Error("gizli ayrıntı");
    });
    const { status, body } = await read(failing());
    expect(status).toBe(500);
    expect(body).toEqual({ error: "Beklenmeyen bir sorun oluştu." });
    expect(log).toHaveBeenCalledOnce();
    log.mockRestore();
  });
});
