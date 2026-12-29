/**
 * Map zoom motion. Flights ease in and out over about a second and a half; people who ask for
 * reduced motion get an instant jump instead (DESIGN.md: respect reduced motion).
 */

export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Leaflet options for a flight of `duration` seconds, or for a jump when motion is reduced. */
export function flight(duration = 1.6, extra = {}) {
  return reducedMotion() ? { ...extra, animate: false } : { ...extra, animate: true, duration, easeLinearity: 0.2 };
}

/** Map options shared by the Leaflet maps: fractional zoom and a gentler scroll-wheel step. */
export const SMOOTH_ZOOM = { zoomSnap: 0.25, zoomDelta: 0.5, wheelPxPerZoomLevel: 120 };
