import { buildOpenApiDocument } from "@/lib/api-docs";
import { apiRoute, methodNotAllowed } from "@/lib/http";

export const GET = apiRoute(async () => Response.json(buildOpenApiDocument()));

const notAllowed = methodNotAllowed("GET");
export {
  notAllowed as POST,
  notAllowed as PUT,
  notAllowed as PATCH,
  notAllowed as DELETE,
};
