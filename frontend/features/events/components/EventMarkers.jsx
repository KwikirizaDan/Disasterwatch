"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import { Marker, useMap } from "react-leaflet";
import { useQuery } from "@tanstack/react-query";
import { apiQuery, withParams } from "@/lib/query";
import { isLive, levelOf } from "@/components/dashboard/PingDot";
import { pingIcon } from "../lib/pingIcon";

const hasPoint = (e) => Number.isFinite(e.latitude) && Number.isFinite(e.longitude);

/** One clickable event: the pulsing marker opens the event details page (Enter works too). */
function EventMarker({ event }) {
  const router = useRouter();
  const open = () => router.push(`/events/${event.id}`);
  const live = isLive(event.status);
  const icon = useMemo(() => pingIcon({ severity: event.severity, live }), [event.severity, live]);
  const level = levelOf(event.severity);
  const label = `Open ${event.title}: ${level.label.toLowerCase()} severity${event.category ? ` ${event.category.name.toLowerCase()}` : ""}${event.district ? `, ${event.district.name}` : ""}`;

  return (
    <Marker
      position={[event.latitude, event.longitude]}
      icon={icon}
      title={label}
      alt={label}
      keyboard
      riseOnHover
      eventHandlers={{
        click: open,
        // Leaflet only maps Enter to a popup, not to click, so handle it here for keyboard users.
        keypress: (e) => {
          if (e.originalEvent.key === "Enter") open();
        },
      }}
    />
  );
}

/**
 * Live public events as clickable radar markers. On first load the view widens to take in every
 * event and `include` (e.g. the pilot area), so markers outside the starting view are not missed.
 */
export default function EventMarkers({ include }) {
  const map = useMap();
  const fitted = useRef(false);
  const events = useQuery({
    queryKey: ["events", "map"],
    queryFn: () => apiQuery(withParams("/v1/events", { limit: 100 })),
    select: (d) => d.items.filter(hasPoint),
    refetchInterval: 60_000,
  });
  const items = useMemo(() => events.data ?? [], [events.data]);

  useEffect(() => {
    if (fitted.current || !items.length) return;
    fitted.current = true;
    const bounds = L.latLngBounds(items.map((e) => [e.latitude, e.longitude]));
    if (include) bounds.extend(include);
    map.fitBounds(bounds, { padding: [80, 80], maxZoom: 12, animate: false });
  }, [items, include, map]);

  return items.map((event) => <EventMarker key={event.id} event={event} />);
}
