import { apiRoute, errorResponse } from "@/lib/http";

/** Tanımlı uçların dışında kalan her /api adresi. */
const notFound = apiRoute(async () =>
  errorResponse(404, "Böyle bir API adresi yok."),
);

export {
  notFound as GET,
  notFound as POST,
  notFound as PUT,
  notFound as PATCH,
  notFound as DELETE,
};
