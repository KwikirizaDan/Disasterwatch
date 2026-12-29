/**
 * Estimated reach of an event, drawn as rings when staff have not mapped the affected area.
 * These are planning estimates from hazard type and severity, not measurements, and the map
 * labels them so. A staff-mapped area (`affected_area_geojson`) always replaces them.
 */

/** Typical reach in kilometres of a severity-3 ("High") event, by hazard. */
const BASE_KM = {
  flood: 3,
  landslide: 0.8,
  mudslide: 0.8,
  wildfire: 2,
  storm: 6,
  hailstorm: 3,
  drought: 25,
  food_insecurity: 25,
  disease_outbreak: 5,
  infrastructure_failure: 1,
};
const DEFAULT_KM = 2;

/** How severity scales the reach. */
const SEVERITY_SCALE = { 1: 0.4, 2: 0.7, 3: 1, 4: 1.6 };

/** Category slugs can carry a suffix (e.g. "hailstorm_91b64a"); match on the known prefix. */
function baseKm(slug = "") {
  const key = Object.keys(BASE_KM).find((k) => slug === k || slug.startsWith(`${k}_`));
  return key ? BASE_KM[key] : DEFAULT_KM;
}

/** Outer reach in metres for a hazard slug and severity (1–4). */
export function reachMetres(slug, severity) {
  return Math.round(baseKm(slug) * (SEVERITY_SCALE[severity] ?? 1) * 1000);
}

/** The three rings, outermost first so the hotter cores draw on top. */
export const RING_BANDS = [
  { key: "outer", share: 1, fill: 0.12, label: "Possible reach" },
  { key: "middle", share: 0.6, fill: 0.2, label: "Likely affected" },
  { key: "core", share: 0.3, fill: 0.32, label: "Worst affected" },
];

/** "3 km" or "800 m". */
export function formatDistance(metres) {
  return metres >= 1000 ? `${Number((metres / 1000).toFixed(1))} km` : `${metres} m`;
}
