import { searchUnits } from "@/features/places/server/ugLocale";

/**
 * GET /api/places?q=bukalasi: Uganda's districts, counties, sub-counties, parishes and villages
 * whose name matches, with the units above each one. Public data from the `ug-locale` package.
 */
export async function GET(request) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").slice(0, 60);
  const items = searchUnits(q);
  return Response.json({ items }, { headers: { "Cache-Control": "public, max-age=86400" } });
}
