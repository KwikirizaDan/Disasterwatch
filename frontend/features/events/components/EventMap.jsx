"use client";

import "leaflet/dist/leaflet.css";
import { useMemo } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer } from "react-leaflet";
import { useTheme } from "next-themes";
import { BASEMAPS, BASEMAP_ATTRIBUTION, BASEMAP_MAX_ZOOM } from "@/features/maps/lib/basemaps";
import { isLive, severityColor } from "@/components/dashboard/PingDot";

/** The radar marker (globals.css `.dw-marker`): rings ripple out while the event is live. */
function pingIcon({ severity, live }) {
  const size = 26;
  const box = size * 2;
  const rings = live ? [0, 0.8, 1.6].map((d) => `<span class="dw-ping" style="animation-delay:${d}s"></span>`).join("") : "";
  return L.divIcon({
    className: "dw-marker-wrap",
    iconSize: [box, box],
    iconAnchor: [box / 2, box / 2],
    html: `<div class="dw-marker is-selected" style="--c:${severityColor(severity)};--s:${size}px">
      ${rings}
      <span class="dw-halo"></span>
      ${live ? '<span class="dw-sweep"></span>' : ""}
      <span class="dw-core">${Number(severity)}</span>
    </div>`,
  });
}

/** A map centred on one event, with its pulsing marker. `position` is [lat, lon]. */
export default function EventMap({ position, severity, status, label, zoom = 11 }) {
  const { resolvedTheme } = useTheme();
  const tiles = resolvedTheme === "dark" ? BASEMAPS.dark : BASEMAPS.light;
  const icon = useMemo(() => pingIcon({ severity, live: isLive(status) }), [severity, status]);
  return (
    <MapContainer center={position} zoom={zoom} minZoom={4} maxZoom={BASEMAP_MAX_ZOOM} scrollWheelZoom={false} className="world-map h-full w-full" aria-label={label}>
      <TileLayer url={tiles.base} attribution={BASEMAP_ATTRIBUTION} maxZoom={BASEMAP_MAX_ZOOM} />
      <TileLayer url={tiles.labels} maxZoom={BASEMAP_MAX_ZOOM} />
      <Marker position={position} icon={icon} title={label} alt={label} keyboard={false} />
    </MapContainer>
  );
}
