import { unstable_rethrow } from "next/navigation";
import type { z } from "zod";

export function errorResponse(
  status: 400 | 404 | 405 | 409 | 500,
  message: string,
  headers?: HeadersInit,
): Response {
  return Response.json({ error: message }, { status, headers });
}

/**
 * Bütün uçları sarar: beklenmeyen hata da JSON gövdeyle 500 döner. Ayrıntı
 * yalnızca sunucu günlüğüne yazılır, istemciye gösterilmez.
 */
export function apiRoute<Args extends unknown[]>(
  handler: (...args: Args) => Promise<Response>,
): (...args: Args) => Promise<Response> {
  return async (...args) => {
    try {
      return await handler(...args);
    } catch (error) {
      // Next.js'in kendi akış hataları (ör. cookies) yutulmamalı.
      unstable_rethrow(error);
      console.error(error);
      return errorResponse(500, "Beklenmeyen bir sorun oluştu.");
    }
  };
}

/** Ucun desteklemediği metotlar için. */
export function methodNotAllowed(...allowed: string[]) {
  return async () =>
    errorResponse(405, "Bu adres bu metodu desteklemiyor.", {
      Allow: allowed.join(", "),
    });
}

export type Parsed<T> =
  { ok: true; data: T } | { ok: false; response: Response };

function validate<S extends z.ZodType>(
  schema: S,
  input: unknown,
): Parsed<z.output<S>> {
  const result = schema.safeParse(input);
  if (result.success) return { ok: true, data: result.data };
  const message = result.error.issues[0]?.message ?? "Geçersiz istek.";
  return { ok: false, response: errorResponse(400, message) };
}

/** Boş bırakılan parametre (?ara=) hiç gönderilmemiş sayılır. */
export function parseQuery<S extends z.ZodType>(request: Request, schema: S) {
  const entries = [...new URL(request.url).searchParams].filter(
    ([, value]) => value.trim() !== "",
  );
  return validate(schema, Object.fromEntries(entries));
}

export async function parseBody<S extends z.ZodType>(
  request: Request,
  schema: S,
): Promise<Parsed<z.output<S>>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return {
      ok: false,
      response: errorResponse(400, "Geçersiz istek gövdesi."),
    };
  }
  return validate(schema, body);
}
