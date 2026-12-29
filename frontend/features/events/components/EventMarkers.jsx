"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import { Marker, useMap } from "react-leaflet";
import { useQuery } from "@tanstack/react-query";
import { apiQuery, withParams } from "@/lib/query";
import { isLive, levelOf } from "@/components/dashboard/PingDot";
import { flight, reducedMotion } from "@/features/maps/lib/motion";
import { pingIcon } from "../lib/pingIcon";

const hasPoint = (e) => Number.isFinite(e.latitude) && Number.isFinite(e.longitude);

/** One clickable event: the pulsing marker opens the event details page (Enter works too). */
function EventMarker({ event }) {
  const router = useRouter();
  const map = useMap();
  const leaving = useRef(false);
  const href = `/events/${event.id}`;
  // Dive into the marker, then open the event page. Reduced motion skips straight to the page.
  const open = () => {
    if (leaving.current) return;
    leaving.current = true;
    router.prefetch(href);
    if (reducedMotion()) return router.push(href);
    const go = () => router.push(href);
    const fallback = setTimeout(go, 1300);
    map.once("moveend", () => {
      clearTimeout(fallback);
      go();
    });
    map.flyTo([event.latitude, event.longitude], Math.min(Math.max(map.getZoom() + 3, 13), 15), flight(0.9));
  };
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
export default function EventMarkers({ include, autoFit = true }) {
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
    // Skip once the person's location or a searched place has taken over the view.
    if (fitted.current || !autoFit || !items.length) return;
    const bounds = L.latLngBounds(items.map((e) => [e.latitude, e.longitude]));
    if (include) bounds.extend(include);
    // Fly out from the starting view to take in every event (a jump under reduced motion).
    const timer = setTimeout(() => {
      fitted.current = true;
      map.flyToBounds(bounds, flight(1.8, { padding: [80, 80], maxZoom: 12 }));
    }, 500);
    return () => clearTimeout(timer);
  }, [items, include, map, autoFit]);

  return items.map((event) => <EventMarker key={event.id} event={event} />);
}
