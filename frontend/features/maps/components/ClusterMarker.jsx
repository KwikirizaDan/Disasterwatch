"use client";

import { useMemo } from "react";
import L from "leaflet";
import { Marker } from "react-leaflet";
import { LAYER_BY_ID } from "@/features/maps/data/layers";

/** Builds the HTML for a radar bubble: ping pulses, halo, sweep arc and the count. */
function radarIcon({ count, color, delay, selected }) {
  const size = Math.round(22 + Math.sqrt(count) * 6); // core diameter in px
  const box = size * 2; // room for the halo
  const pings = [0, 1, 2]
    .map((i) => `<span class="dw-ping" style="animation-delay:${(delay + i * 0.8).toFixed(2)}s"></span>`)
    .join("");

  return L.divIcon({
    className: "dw-marker-wrap",
    iconSize: [box, box],
    iconAnchor: [box / 2, box / 2],
    html: `<div class="dw-marker${selected ? " is-selected" : ""}" style="--c:${color};--s:${size}px">
      ${pings}
      <span class="dw-halo"></span>
      <span class="dw-sweep"></span>
      <span class="dw-core">${Number(count)}</span>
    </div>`,
  });
}

/** Leaflet marker showing a cluster as a radar bubble. */
export default function ClusterMarker({ cluster, selected, delay, onSelect }) {
  const { color, label } = LAYER_BY_ID[cluster.layer];
  const icon = useMemo(
    () => radarIcon({ count: cluster.count, color, delay, selected }),
    [cluster.count, color, delay, selected]
  );

  return (
    <Marker
      position={[cluster.coords[1], cluster.coords[0]]}
      icon={icon}
      title={`${cluster.count} ${label.toLowerCase()} events in ${cluster.region}`}
      alt={`${cluster.count} ${label.toLowerCase()} events in ${cluster.region}`}
      keyboard
      eventHandlers={{ click: () => onSelect(cluster.id) }}
    />
  );
}
