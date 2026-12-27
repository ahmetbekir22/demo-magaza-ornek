import { z } from "zod";
import { products } from "@/data/products";
import { reviews } from "@/data/reviews";
import { summarizeCart, toCartResponse } from "./cart";
import { CITIES, estimateDelivery } from "./delivery";
import {
  cartSchema,
  deliverySchema,
  errorSchema,
  favoritesSchema,
  productListSchema,
  reviewListSchema,
} from "./response-schemas";
import { queryReviews, reviewsOf, summarizeReviews } from "./reviews";
import {
  addToCartSchema,
  deliveryQuerySchema,
  favoriteSchema,
  productQuerySchema,
  reviewQuerySchema,
  setQuantitySchema,
} from "./schemas";
import { listProducts } from "./shop";

type ErrorStatus = 400 | 404 | 409;

export type ApiEndpoint = {
  id: string;
  method: "GET" | "POST" | "PATCH" | "PUT";
  path: string;
  summary: string;
  description: string;
  pathParams?: { name: string; description: string; example: string }[];
  query?: { schema: z.ZodObject; example: Record<string, string> };
  body?: { schema: z.ZodObject; example: Record<string, unknown> };
  response: { schema: z.ZodType; example: () => unknown };
  errors: Partial<Record<ErrorStatus, string>>;
};

const exampleCart = () =>
  toCartResponse(
    summarizeCart(products, [
      { sku: "keten-gomlek--lacivert--M", quantity: 2 },
    ]),
  );

/** Doküman sayfası, OpenAPI çıktısı ve testler bu tek listeyi kullanır. */
export const apiEndpoints: ApiEndpoint[] = [
  {
    id: "urunler",
    method: "GET",
    path: "/api/products",
    summary: "Ürünleri listele",
    description: "Arama, kategori ve sıralama birlikte kullanılabilir.",
    query: {
      schema: productQuerySchema,
      example: { ara: "canta", sirala: "fiyat-artan" },
    },
    response: {
      schema: productListSchema,
      example: () => {
        const items = listProducts({ search: "termos" });
        return { items, total: items.length };
      },
    },
    errors: { 400: "Geçersiz kategori veya sıralama" },
  },
  {
    id: "yorumlar",
    method: "GET",
    path: "/api/products/{slug}/reviews",
    summary: "Ürünün yorumları",
    description:
      "Filtre yalnızca listeyi etkiler, özet her zaman bütün yorumları anlatır.",
    pathParams: [
      {
        name: "slug",
        description: "Ürünün slug değeri",
        example: "keten-gomlek",
      },
    ],
    query: { schema: reviewQuerySchema, example: { puan: "5" } },
    response: {
      schema: reviewListSchema,
      example: () => {
        const own = reviewsOf(reviews, "keten-gomlek");
        return {
          ...queryReviews(own, { rating: 2 }),
          summary: summarizeReviews(own),
        };
      },
    },
    errors: { 400: "Geçersiz puan, sıralama veya sayfa", 404: "Ürün yok" },
  },
  {
    id: "teslimat",
    method: "GET",
    path: "/api/delivery",
    summary: "Tahmini teslimat",
    description:
      "İstanbul saatiyle 16:00'dan sonraki sipariş ertesi iş günü çıkar. Pazar günü kargo yoktur.",
    query: {
      schema: deliveryQuerySchema,
      example: { sehir: "izmir", urun: "keten-gomlek" },
    },
    response: {
      schema: deliverySchema,
      example: () => ({
        city: { slug: "izmir", name: CITIES.izmir.name },
        ...estimateDelivery({
          now: new Date("2026-12-21T14:30:00+03:00"),
          city: "izmir",
          fastDelivery: true,
        }),
      }),
    },
    errors: { 400: "Şehir geçersiz ya da ürün eksik", 404: "Ürün yok" },
  },
  {
    id: "sepet",
    method: "GET",
    path: "/api/cart",
    summary: "Sepeti oku",
    description:
      "Sepet httpOnly çerezdedir. Çerezde yalnızca SKU ve adet durur, tutarlar her istekte katalogdan hesaplanır.",
    response: { schema: cartSchema, example: exampleCart },
    errors: {},
  },
  {
    id: "sepete-ekle",
    method: "POST",
    path: "/api/cart",
    summary: "Sepete ekle",
    description: "Satırdaki adede ekler ve sepetin son hâlini döner.",
    body: {
      schema: addToCartSchema,
      example: { sku: "omuz-cantasi--bordo--std", quantity: 1 },
    },
    response: { schema: cartSchema, example: exampleCart },
    errors: {
      400: "Geçersiz gövde",
      404: "Ürün seçeneği yok",
      409: "Stok veya 10 adet sınırı aşıldı",
    },
  },
  {
    id: "adet-belirle",
    method: "PATCH",
    path: "/api/cart",
    summary: "Adedi belirle",
    description: "Satırın adedini verilen değere getirir. 0 satırı siler.",
    body: {
      schema: setQuantitySchema,
      example: { sku: "omuz-cantasi--bordo--std", quantity: 0 },
    },
    response: { schema: cartSchema, example: exampleCart },
    errors: {
      400: "Geçersiz gövde",
      404: "Ürün seçeneği yok",
      409: "Stok veya 10 adet sınırı aşıldı",
    },
  },
  {
    id: "favori",
    method: "PUT",
    path: "/api/favorites",
    summary: "Favoriye ekle veya çıkar",
    description: "Aynı istek tekrarlanırsa sonuç değişmez.",
    body: {
      schema: favoriteSchema,
      example: { slug: "seramik-kupa", favorite: true },
    },
    response: {
      schema: favoritesSchema,
      example: () => ({ favorites: ["seramik-kupa"] }),
    },
    errors: { 400: "Geçersiz gövde", 404: "Ürün yok" },
  },
];

function toJsonSchema(schema: z.ZodType, io: "input" | "output") {
  const { $schema: _version, ...rest } = z.toJSONSchema(schema, { io });
  return rest;
}

export type ApiField = {
  name: string;
  in: "path" | "query" | "body";
  required: boolean;
  description: string | undefined;
  schema: z.core.JSONSchema.BaseSchema;
};

/** Bir ucun aldığı bütün alanlar, doğrulama şemasından okunur. */
export function endpointFields(endpoint: ApiEndpoint): ApiField[] {
  const read = (
    schema: z.ZodObject | undefined,
    place: "query" | "body",
  ): ApiField[] => {
    if (!schema) return [];
    // Sorgu metin olarak gelip sayıya çevrilir; anlamlı tip çıktıdadır.
    const json = toJsonSchema(schema, place === "query" ? "output" : "input");
    return Object.entries(json.properties ?? {}).flatMap(([name, property]) => {
      if (typeof property === "boolean") return [];
      const { description, ...rest } = property;
      return [
        {
          name,
          in: place,
          required: json.required?.includes(name) ?? false,
          description,
          schema: rest,
        },
      ];
    });
  };

  return [
    ...(endpoint.pathParams ?? []).map(({ name, description }): ApiField => ({
      name,
      in: "path",
      required: true,
      description,
      schema: { type: "string" },
    })),
    ...read(endpoint.query?.schema, "query"),
    ...read(endpoint.body?.schema, "body"),
  ];
}

export function buildOpenApiDocument() {
  const paths: Record<string, Record<string, unknown>> = {};
  const errorContent = {
    "application/json": { schema: { $ref: "#/components/schemas/Error" } },
  };

  for (const endpoint of apiEndpoints) {
    const errors = { ...endpoint.errors, 500: "Beklenmeyen hata" };
    paths[endpoint.path] = {
      ...paths[endpoint.path],
      [endpoint.method.toLowerCase()]: {
        operationId: endpoint.id,
        summary: endpoint.summary,
        description: endpoint.description,
        parameters: endpointFields(endpoint)
          .filter((field) => field.in !== "body")
          .map((field) => ({
            name: field.name,
            in: field.in,
            required: field.required,
            description: field.description,
            schema: field.schema,
          })),
        ...(endpoint.body && {
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: toJsonSchema(endpoint.body.schema, "input"),
                example: endpoint.body.example,
              },
            },
          },
        }),
        responses: {
          200: {
            description: "Başarılı",
            content: {
              "application/json": {
                schema: toJsonSchema(endpoint.response.schema, "output"),
                example: endpoint.response.example(),
              },
            },
          },
          ...Object.fromEntries(
            Object.entries(errors).map(([status, description]) => [
              status,
              { description, content: errorContent },
            ]),
          ),
        },
      },
    };
  }

  return {
    openapi: "3.1.0",
    info: {
      title: "Demo Mağaza API",
      version: "1.0.0",
      description:
        "Demo mağazanın API'si. Tutarlar kuruş cinsinden tam sayıdır. Hatalar her zaman { error } gövdesiyle döner.",
    },
    servers: [{ url: "/" }],
    paths,
    components: { schemas: { Error: toJsonSchema(errorSchema, "output") } },
  };
}
