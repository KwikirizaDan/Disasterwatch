import L from "leaflet";
import { severityColor } from "@/components/dashboard/PingDot";

/**
 * The radar marker for one event (globals.css `.dw-marker`). Rings ripple out while the event is
 * live; the core shows the severity number. Browser-only: Leaflet touches `window` on import.
 */
export function pingIcon({ severity, live, selected = false, size = 26 }) {
  const box = size * 2;
  const rings = live
    ? [0, 0.8, 1.6].map((d) => `<span class="dw-ping" style="animation-delay:${d}s"></span>`).join("")
    : "";
  return L.divIcon({
    className: "dw-marker-wrap",
    iconSize: [box, box],
    iconAnchor: [box / 2, box / 2],
    popupAnchor: [0, -size / 2],
    html: `<div class="dw-marker${selected ? " is-selected" : ""}" style="--c:${severityColor(severity)};--s:${size}px">
      ${rings}
      <span class="dw-halo"></span>
      ${live ? '<span class="dw-sweep"></span>' : ""}
      <span class="dw-core">${Number(severity)}</span>
    </div>`,
  });
}
