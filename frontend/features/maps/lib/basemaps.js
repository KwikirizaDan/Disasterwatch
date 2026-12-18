/**
 * Esri Canvas basemaps: minimal grey styles that match the dashboard.
 * Light Gray Canvas in light mode, Dark Gray Canvas in dark mode.
 * Base tiles have no labels so the world view stays clean; the "Reference"
 * layer adds place names once the user zooms in.
 *
 * These public tile endpoints work without a key for development. For a
 * production launch, check Esri's terms (or switch to a keyed provider).
 * Attribution is required.
 */
const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas";

export const BASEMAP_ATTRIBUTION =
  'Tiles &copy; <a href="https://www.esri.com">Esri</a> &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors';

export const BASEMAPS = {
  light: {
    base: `${ESRI}/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}`,
    labels: `${ESRI}/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}`,
  },
  dark: {
    base: `${ESRI}/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}`,
    labels: `${ESRI}/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}`,
  },
};

/** Esri Canvas tiles go up to zoom 16. */
export const BASEMAP_MAX_ZOOM = 16;

/** Zoom level from which place-name labels are shown. */
export const LABELS_MIN_ZOOM = 4;
