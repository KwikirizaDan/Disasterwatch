# Mapbox map styles

Action For Disaster has a gallery of Mapbox styles for weather plus public Esri and OpenStreetMap basemaps for reference, terrain and imagery. Each style has its own page, and the map keeps the usual cluster markers, layer toggles, zoom and full-screen controls. The original four styles require a Mapbox public token; the added Esri and OpenStreetMap styles work without one.

Map pages also have **Flat**, **3D globe** and **3D tilt** views. Globe and tilt use MapLibre GL with the same raster basemaps and event clusters; the globe can auto-rotate. The flat Leaflet map remains the default. The tilted view provides perspective camera tilt; a true elevation surface needs an elevation tile provider and is not enabled here.

| Page | Style | Category | Mapbox base style | Live overlay |
| --- | --- | --- | --- | --- |
| [`/maps/storm-radar`](#storm-radar-weather) | Storm Radar | Weather | `mapbox/dark-v11` | RainViewer precipitation radar |
| [`/maps/global-rainfall`](#global-rainfall-weather) | Global Rainfall | Weather | `mapbox/light-v11` | NASA GIBS, GPM IMERG rainfall rate |
| [`/maps/hazard-terrain`](#hazard-terrain-disaster) | Hazard Terrain | Disaster | `mapbox/outdoors-v12` | none |
| [`/maps/satellite-recon`](#satellite-recon-disaster) | Satellite Recon | Disaster | `mapbox/satellite-streets-v12` | none |
| `/maps/street-map` | Street Map | Reference | Esri World Street Map | none |
| `/maps/topographic` | Topographic | Terrain | Esri World Topo Map | none |
| `/maps/imagery` | Satellite Imagery | Imagery | Esri World Imagery | none |
| `/maps/imagery-labels` | Imagery with Labels | Imagery | Esri World Imagery + labels | none |
| `/maps/terrain-shaded` | Shaded Relief | Terrain | Esri World Shaded Relief | none |
| `/maps/physical` | Physical Map | Terrain | Esri World Physical Map | none |
| `/maps/ocean` | Ocean Basemap | Reference | Esri World Ocean Base | none |
| `/maps/national-geographic` | National Geographic | Reference | Esri NatGeo World Map | none |
| `/maps/light-gray` | Light Gray | Reference | Esri Light Gray Canvas | none |
| `/maps/dark-gray` | Dark Gray | Reference | Esri Dark Gray Canvas | none |
| `/maps/humanitarian` | Humanitarian | Disaster | OpenStreetMap standard tiles | none |

`/maps` is a gallery page with a preview card for each style. The **Data & Maps** link in the header now goes there.

---

## Setup

1. Put your Mapbox **public** token (it starts with `pk.`) in `frontend/.env.local`:

   ```env
   NEXT_PUBLIC_MAPBOX_TOKEN=pk.your_token_here
   ```

   - The file must be in `frontend/`, because that is the Next.js project root. A `.env.local` at the repo root is **not** read.
   - Browser code can only read the variable if it has the `NEXT_PUBLIC_` prefix.
   - `frontend/.gitignore` already ignores `.env*`, so this file is never committed.

2. Restart `npm run dev` after you change env variables. Next.js reads them only at startup.

3. **Lock the token down.** A public token ends up in the browser, so anyone can see it. In the Mapbox account under **Tokens**, add a URL restriction listing your production domain and `http://localhost:3000`.

You don't need API keys for the RainViewer and NASA GIBS overlays.

---

## The styles

### Storm Radar (weather)

- **Base:** Mapbox Dark (`dark-v11`). The dark background makes radar colours stand out.
- **Overlay:** the latest [RainViewer](https://www.rainviewer.com/api.html) radar frame. The page reads `https://api.rainviewer.com/public/weather-maps.json`, takes the newest `radar.past` frame, and checks for a new one every 10 minutes.
- **Tile URL:** `{host}{path}/256/{z}/{x}/{y}/2/1_1.png`. That is colour scheme 2 ("Universal Blue"), with smoothing on and snow shown.
- **Limits:** the free tiles stop at zoom 7 (`maxNativeZoom: 7`), and Leaflet upscales them past that. There is no coverage where no ground radar exists, such as most of Africa and the open ocean.
- **Best for:** storms, heavy rain, flash-flood watch and hurricane landfall.

### Global Rainfall (weather)

- **Base:** Mapbox Light (`light-v11`).
- **Overlay:** NASA [GIBS](https://nasa-gibs.github.io/gibs-api-docs/) layer `IMERG_Precipitation_Rate`, the GPM satellite rainfall rate in mm/h, updated every half hour.
- **Tile URL:** `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/IMERG_Precipitation_Rate/default/default/GoogleMapsCompatible_Level6/{z}/{y}/{x}.png`. `default` as the date means "latest available".
- **Limits:** the data stops at zoom 6 (`maxNativeZoom: 6`), and the newest data is a few hours old.
- **Best for:** tropical cyclones over the ocean, monsoons, and regions without radar. Unlike radar, it covers the whole globe.

### Hazard Terrain (disaster)

- **Base:** Mapbox Outdoors (`outdoors-v12`), with hillshade, elevation contours, rivers, water bodies, forest and land cover.
- **Best for:** reading how terrain shapes a disaster: flood plains and river basins, the slopes a wildfire climbs, landslides and volcanoes.

### Satellite Recon (disaster)

- **Base:** Mapbox Satellite Streets (`satellite-streets-v12`), satellite imagery with roads and place labels on top.
- **Best for:** seeing the ground at an event: settlements, coastlines, burn scars, and roads for access and evacuation.

---

## How it works

| File | Role |
| --- | --- |
| `lib/map/mapStyles.js` | The style registry (`MAP_STYLES`), Mapbox and Esri tile URL helpers, preview URLs and attributions. |
| `components/map/StyleOverlay.jsx` | Renders a style's live overlay layer. For RainViewer it first fetches the newest frame. |
| `components/map/LeafletMap.jsx` | The default flat map renderer. |
| `components/map/AdvancedMap.jsx` | MapLibre globe and tilted map renderer with event markers and raster basemaps. |
| `components/map/WorldMap.jsx` | Passes `styleId` through. A new `className` prop sets the map height. |
| `components/map/StyleCard.jsx` | The preview card used on `/maps`. The image comes from the Mapbox Static Images API. |
| `app/maps/page.js` | The `/maps` gallery. |
| `app/maps/[style]/page.js` | One page per style. `generateStaticParams` pre-renders all four, and `dynamicParams = false` makes any other slug return a 404. |

Mapbox styles go into Leaflet as **512 px raster tiles** from the Static Tiles API. Esri and OpenStreetMap styles use **256 px raster tiles**. The project needs no new dependencies:

```txt
https://api.mapbox.com/styles/v1/mapbox/{style}/tiles/512/{z}/{x}/{y}@2x?access_token=TOKEN
```

The tiles are 512 px, so the layer uses `tileSize={512}` and `zoomOffset={-1}` to stay in step with Leaflet's 256 px zoom grid.

### Using a style elsewhere

```jsx
import WorldMap from "@/components/map/WorldMap";

<WorldMap styleId="storm-radar" />          // any id from MAP_STYLES
<WorldMap />                                // default Esri grey basemap
```

### Adding a style

Add an entry to `MAP_STYLES` in `lib/map/mapStyles.js`:

```js
{
  id: "my-style",                 // URL slug: /maps/my-style
  category: "weather",            // "weather" | "disaster"
  name: "My Style",
  summary: "One line for the card.",
  description: "Paragraph for the style page.",
  useFor: ["...", "..."],
  mapboxStyle: "streets-v12",     // any style under mapbox/
  attribution: MAPBOX_ATTRIBUTION,
  preview: { lon: 0, lat: 20, zoom: 1 },
  overlay: null,                  // or { kind: "tiles", url, attribution, opacity, maxNativeZoom, label, source, legend: [...] }
}
```

The page, the gallery card and the switcher button are all created from this entry automatically. Public raster styles can be registered with a `tileUrl`, `previewTile`, and correct provider attribution.

To use a **custom style you designed in Mapbox Studio**, change `mapboxTileUrl()` so it takes the owner as well as the style id. The URL becomes `styles/v1/<your-username>/<style-id>/tiles/...`. Your public token can read your own styles.

---

## Attribution and terms

- **Mapbox:** the attribution control shows "© Mapbox © OpenStreetMap Improve this map", plus "© Maxar" on satellite. Don't remove it. Mapbox's terms also require the Mapbox wordmark on maps. Add it before a production launch: the official logo is linked from <https://docs.mapbox.com/help/getting-started/attribution/>.
- **RainViewer:** the free API is for personal and small-scale use and must be credited (shown in the attribution). Read <https://www.rainviewer.com/api.html> before a commercial launch.
- **NASA GIBS:** free to use. Credit it as NASA GIBS (shown in the attribution).
- **Usage:** each map view loads Mapbox tiles, and each card on `/maps` loads one Static Images request. Both count toward your Mapbox free tier. Check the usage page in your Mapbox account.

## Known limitations

- The legend colours are approximate. They show the overall scale, not exact values.
- The radar and rainfall layers always show the latest data. They don't follow the timeline slider's year.
- If an overlay fails to load, the base map still shows, without the overlay.
