"use client";

import { useQuery } from "@tanstack/react-query";
import { apiQuery, withParams } from "@/lib/query";

export const hasPoint = (e) => Number.isFinite(e.latitude) && Number.isFinite(e.longitude);

/** Live public events, as one cached request (also usable with queryClient.ensureQueryData). */
export const mapEventsQuery = {
  queryKey: ["events", "map"],
  queryFn: () => apiQuery(withParams("/v1/events", { limit: 100 })),
};

/**
 * Live public events that have a map position, refreshed every minute. Shared by the map markers
 * and the "Near you" list, so both read one cached request.
 */
export function useMapEvents() {
  return useQuery({
    ...mapEventsQuery,
    select: (d) => d.items.filter(hasPoint),
    refetchInterval: 60_000,
  });
}
