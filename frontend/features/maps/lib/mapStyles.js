/**
 * Mapbox map styles for Action For Disaster: two weather styles and two disaster styles.
 *
 * Each style is a Mapbox-hosted base map (served as raster tiles through the
 * Mapbox Static Tiles API so it drops straight into Leaflet) plus an optional
 * live data overlay. See docs/MAPBOX_MAP_STYLES.md for details.
 *
 * Needs NEXT_PUBLIC_MAPBOX_TOKEN (a public `pk.` token) in frontend/.env.local.
 */

export const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";

const OSM = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
const MAPBOX_ATTRIBUTION =
  '&copy; <a href="https://www.mapbox.com/about/maps/" target="_blank" rel="noopener">Mapbox</a> ' +
  `${OSM} <strong><a href="https://www.mapbox.com/map-feedback/" target="_blank" rel="noopener">Improve this map</a></strong>`;
const MAXAR = '&copy; <a href="https://www.maxar.com/" target="_blank" rel="noopener">Maxar</a>';

/** Leaflet tile URL for a Mapbox style (512px tiles, retina). */
export function mapboxTileUrl(styleId) {
  return `https://api.mapbox.com/styles/v1/mapbox/${styleId}/tiles/512/{z}/{x}/{y}@2x?access_token=${MAPBOX_TOKEN}`;
}

/** Static preview image of a Mapbox style (used for the style cards). */
export function mapboxPreviewUrl(styleId, { lon = 10, lat = 20, zoom = 0.8, width = 600, height = 320 } = {}) {
  return `https://api.mapbox.com/styles/v1/mapbox/${styleId}/static/${lon},${lat},${zoom}/${width}x${height}@2x?attribution=false&logo=false&access_token=${MAPBOX_TOKEN}`;
}

export const STYLE_CATEGORIES = {
  weather: { label: "Weather" },
  disaster: { label: "Disaster" },
  reference: { label: "Reference" },
  terrain: { label: "Terrain" },
  imagery: { label: "Imagery" },
};

const ESRI_MAPS = "https://server.arcgisonline.com/ArcGIS/rest/services";
const ESRI_ATTRIBUTION = '&copy; <a href="https://www.esri.com/">Esri</a> &mdash; Sources: Esri, HERE, Garmin, USGS, Intermap, OpenStreetMap contributors';

function esriStyle(id, name, category, service, summary, useFor, preview = [2, 2, 1]) {
  const isOsm = service === "OpenStreetMap/Mapnik";
  const tileUrl = isOsm ? "https://tile.openstreetmap.org/{z}/{x}/{y}.png" : `${ESRI_MAPS}/${service}/MapServer/tile/{z}/{y}/{x}`;
  const style = {
    id, name, category, summary, description: summary,
    useFor, tileUrl, attribution: isOsm ? OSM : ESRI_ATTRIBUTION, maxZoom: isOsm ? 19 : 18,
    previewTile: isOsm ? "https://tile.openstreetmap.org/2/2/1.png" : `${ESRI_MAPS}/${service}/MapServer/tile/${preview[0]}/${preview[2]}/${preview[1]}`,
    overlay: null,
  };
  if (id === "imagery-labels") {
    style.tileUrl = `${ESRI_MAPS}/World_Imagery/MapServer/tile/{z}/{y}/{x}`;
    style.labelsTileUrl = `${ESRI_MAPS}/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}`;
    style.previewTile = `${ESRI_MAPS}/World_Imagery/MapServer/tile/${preview[0]}/${preview[2]}/${preview[1]}`;
  }
  return style;
}

export const MAP_STYLES = [
  {
    id: "storm-radar",
    category: "weather",
    name: "Storm Radar",
    summary: "Live precipitation radar on a dark base map.",
    description:
      "Rain and snow from ground radar stations, refreshed about every 10 minutes. The dark base keeps the radar colours readable, so storm cells and rain bands stand out.",
    useFor: ["Tracking storms and heavy rain", "Flash-flood watch", "Hurricane landfall"],
    mapboxStyle: "dark-v11",
    attribution: MAPBOX_ATTRIBUTION,
    preview: { lon: -80, lat: 30, zoom: 2 },
    overlay: {
      kind: "rainviewer",
      label: "Radar precipitation",
      source: "RainViewer",
      attribution: '<a href="https://www.rainviewer.com/" target="_blank" rel="noopener">RainViewer</a>',
      opacity: 0.8,
      // RainViewer's free tiles stop at zoom 7; Leaflet upscales beyond that.
      maxNativeZoom: 7,
      legend: [
        { label: "Light", color: "#88ddee" },
        { label: "Moderate", color: "#0099cc" },
        { label: "Heavy", color: "#ffee00" },
        { label: "Extreme", color: "#ff4400" },
      ],
    },
  },
  {
    id: "global-rainfall",
    category: "weather",
    name: "Global Rainfall",
    summary: "NASA satellite rainfall rate on a light base map.",
    description:
      "Half-hourly rainfall rate from NASA's GPM IMERG satellites. Unlike radar it covers the whole planet, including oceans and regions without ground stations.",
    useFor: ["Tropical cyclones over the ocean", "Monsoon and rainy seasons", "Regions with no radar"],
    mapboxStyle: "light-v11",
    attribution: MAPBOX_ATTRIBUTION,
    preview: { lon: 80, lat: 10, zoom: 1.4 },
    overlay: {
      kind: "tiles",
      label: "Rainfall rate (mm/h)",
      source: "NASA GIBS / GPM IMERG",
      url: "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/IMERG_Precipitation_Rate/default/default/GoogleMapsCompatible_Level6/{z}/{y}/{x}.png",
      attribution: '<a href="https://earthdata.nasa.gov/gibs" target="_blank" rel="noopener">NASA GIBS</a>',
      opacity: 0.75,
      maxNativeZoom: 6,
      legend: [
        { label: "< 1", color: "#7fdcf0" },
        { label: "1–5", color: "#3cb93c" },
        { label: "5–20", color: "#f2e600" },
        { label: "> 20", color: "#e8331f" },
      ],
    },
  },
  {
    id: "hazard-terrain",
    category: "disaster",
    name: "Hazard Terrain",
    summary: "Hillshade, contours, rivers and land cover.",
    description:
      "Mapbox Outdoors shows relief, elevation contours, rivers and forest cover. Use it to read how terrain shapes a disaster: where water collects, which slopes fires climb, and where landslides start.",
    useFor: ["Flood plains and river basins", "Wildfire spread on slopes", "Landslides and volcanoes"],
    mapboxStyle: "outdoors-v12",
    attribution: MAPBOX_ATTRIBUTION,
    preview: { lon: 86, lat: 28, zoom: 3 },
    overlay: null,
  },
  {
    id: "satellite-recon",
    category: "disaster",
    name: "Satellite Recon",
    summary: "High-resolution satellite imagery with roads and places.",
    description:
      "Satellite imagery with streets and place names on top. Use it to see the ground where an event happened: settlements, coastlines, burn scars, and roads for access and evacuation.",
    useFor: ["Impact and damage context", "Evacuation and access routes", "Coastal and sea-level events"],
    mapboxStyle: "satellite-streets-v12",
    attribution: `${MAPBOX_ATTRIBUTION} ${MAXAR}`,
    preview: { lon: 120, lat: 15, zoom: 3 },
    overlay: null,
  },
  esriStyle("street-map", "Street Map", "reference", "World_Street_Map", "A detailed global street map with roads, boundaries and place names.", ["Finding cities and roads", "General orientation"]),
  esriStyle("topographic", "Topographic", "terrain", "World_Topo_Map", "Topographic reference with landforms, roads, waterways and elevation context.", ["Route planning", "Terrain and river context"]),
  esriStyle("imagery", "Satellite Imagery", "imagery", "World_Imagery", "Global satellite and aerial imagery for viewing land cover and settlements.", ["Damage context", "Land cover and settlement inspection"]),
  esriStyle("imagery-labels", "Imagery with Labels", "imagery", "World_Imagery", "Satellite imagery with a transparent reference layer of place names and boundaries.", ["Locating places in imagery", "Event impact review"]),
  esriStyle("terrain-shaded", "Shaded Relief", "terrain", "World_Shaded_Relief", "Global shaded relief that makes major landforms and elevation patterns easy to see.", ["Regional terrain context", "Mountain and basin overview"]),
  esriStyle("physical", "Physical Map", "terrain", "World_Physical_Map", "Physical geography with shaded relief, land cover and water features.", ["Regional geography", "Land and water context"]),
  esriStyle("ocean", "Ocean Basemap", "reference", "Ocean/World_Ocean_Base", "Ocean-focused reference map with bathymetry, coastal detail and marine labels.", ["Coastal hazards", "Marine and cyclone context"]),
  esriStyle("national-geographic", "National Geographic", "reference", "NatGeo_World_Map", "A richly detailed reference map designed for global geographic exploration.", ["Geographic context", "Presentation maps"]),
  esriStyle("light-gray", "Light Gray", "reference", "Canvas/World_Light_Gray_Base", "A quiet light canvas that keeps event markers and overlays prominent.", ["Clean dashboards", "Data overlays"], [2, 2, 1]),
  esriStyle("dark-gray", "Dark Gray", "reference", "Canvas/World_Dark_Gray_Base", "A dark neutral canvas for bright hazard layers and event markers.", ["Night-friendly viewing", "Data overlays"], [2, 2, 1]),
  esriStyle("humanitarian", "Humanitarian", "disaster", "OpenStreetMap/Mapnik", "OpenStreetMap reference tiles for a familiar, detailed view of roads and settlements.", ["Finding local roads", "Humanitarian response"]),
];

export const MAP_STYLE_BY_ID = Object.fromEntries(MAP_STYLES.map((s) => [s.id, s]));
