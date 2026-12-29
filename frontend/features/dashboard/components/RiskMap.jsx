"use client";

import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import L from "leaflet";
import { Circle, MapContainer, Marker, TileLayer, Tooltip, useMap } from "react-leaflet";
import { useTheme } from "next-themes";
import { BASEMAPS, BASEMAP_ATTRIBUTION, BASEMAP_MAX_ZOOM } from "@/features/maps/lib/basemaps";
import { MAPBOX_TOKEN, MAP_STYLE_BY_ID, mapboxTileUrl } from "@/features/maps/lib/mapStyles";

// "Hazard Terrain" (Mapbox Outdoors): relief, contours, rivers and land cover.
const HAZARD_TERRAIN = MAP_STYLE_BY_ID["hazard-terrain"];

import { RISK_CENTER } from "../lib/riskArea";
import EventMarkers from "@/features/events/components/EventMarkers";
import { SMOOTH_ZOOM, flight } from "@/features/maps/lib/motion";

/**
 * Overlapping risk zones, drawn largest first so the hotter cores sit on top
 * (the heat-blob look of the reference). Radii in metres. Sample geometry.
 */
const ZONES = [
  { center: [0.36, 32.55], radius: 9500, color: "#7fb069", opacity: 0.22 },
  { center: [0.31, 32.64], radius: 7800, color: "#9cc26b", opacity: 0.22 },
  { center: [0.35, 32.59], radius: 6200, color: "#e3b505", opacity: 0.28 },
  { center: [0.33, 32.61], radius: 4300, color: "#e8710a", opacity: 0.32 },
  { center: [0.34, 32.6], radius: 2500, color: "#c8261b", opacity: 0.32 },
];

const pin = L.divIcon({
  className: "",
  html: `<span style="display:flex;width:34px;height:34px;border-radius:999px;background:#fff;align-items:center;justify-content:center;box-shadow:0 4px 14px rgb(16 36 47 / .25)">
    <span style="display:block;width:18px;height:18px;border-radius:999px;background:#1f6f8b;border:4px solid #d9eef5"></span></span>`,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

/** "You are here": a blue dot with a soft pulse (globals.css `.afd-me`). */
const meIcon = L.divIcon({
  className: "",
  html: '<span class="afd-me"><span class="afd-me-ring"></span><span class="afd-me-dot"></span></span>',
  iconSize: [44, 44],
  iconAnchor: [22, 22],
});

/** A searched place: a dark pin with a white ring. */
const placeIcon = L.divIcon({
  className: "",
  html: '<span class="afd-place-pin"></span>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

/**
 * Flies to `target` ({ lat, lon, bbox?, radiusKm?, zoom? }) whenever its `key` changes: to the
 * place's bounding box, to a ring of `radiusKm` around the point, or to the point.
 */
function FlyTo({ target }) {
  const map = useMap();
  const key = target?.key;
  useEffect(() => {
    if (!target) return;
    // On wide screens keep framed areas clear of the search panel (left) and the legend (bottom).
    const wide = map.getSize().x >= 900;
    const pad = wide ? { paddingTopLeft: [470, 110], paddingBottomRight: [90, 110] } : { padding: [40, 40] };
    if (target.bbox) {
      const [w, s, e, n] = target.bbox;
      map.flyToBounds([[s, w], [n, e]], flight(1.6, { ...pad, maxZoom: 14 }));
    } else if (target.radiusKm) {
      // The whole search ring around the person, so nearby events are in view.
      map.flyToBounds(L.latLng(target.lat, target.lon).toBounds(target.radiusKm * 2000), flight(1.6, pad));
    } else {
      map.flyTo([target.lat, target.lon], target.zoom ?? 13, flight(1.6));
    }
    // Fly only when a new target arrives, not when the same one re-renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key]);
  return null;
}

function Ready({ onReady }) {
  const map = useMap();
  useEffect(() => {
    onReady?.(map);
  }, [map, onReady]);
  return null;
}

/**
 * Home map. `me` is the person's GPS position ({ lat, lon, accuracy }), kept in the browser only;
 * `place` is a searched place; `target` is where to fly next; `nearKm` draws the "Near you" ring.
 */
export default function RiskMap({ onReady, me, place, target, nearKm }) {
  const { resolvedTheme } = useTheme();
  const tiles = resolvedTheme === "dark" ? BASEMAPS.dark : BASEMAPS.light;

  return (
    <MapContainer
      center={RISK_CENTER}
      zoom={12}
      minZoom={6}
      maxZoom={MAPBOX_TOKEN ? 18 : BASEMAP_MAX_ZOOM}
      zoomControl={false}
      attributionControl
      {...SMOOTH_ZOOM}
      className="h-full w-full"
      aria-label="Flood risk map with live disaster events. Select an event marker to open its details."
    >
      {MAPBOX_TOKEN ? (
        <TileLayer
          url={mapboxTileUrl(HAZARD_TERRAIN.mapboxStyle)}
          attribution={HAZARD_TERRAIN.attribution}
          tileSize={512}
          zoomOffset={-1}
          maxZoom={18}
        />
      ) : (
        // No Mapbox token: fall back to the keyless Esri canvas.
        <>
          <TileLayer url={tiles.base} attribution={BASEMAP_ATTRIBUTION} maxZoom={BASEMAP_MAX_ZOOM} />
          <TileLayer url={tiles.labels} maxZoom={BASEMAP_MAX_ZOOM} />
        </>
      )}
      {ZONES.map((zone, i) => (
        <Circle
          key={i}
          center={zone.center}
          radius={zone.radius}
          pathOptions={{ stroke: false, fillColor: zone.color, fillOpacity: zone.opacity }}
        />
      ))}
      <Marker position={RISK_CENTER} icon={pin} keyboard={false} interactive={false} />
      <EventMarkers include={RISK_CENTER} autoFit={!target} />
      {me && (
        <>
          {nearKm && (
            <Circle
              center={[me.lat, me.lon]}
              radius={nearKm * 1000}
              interactive={false}
              pathOptions={{ color: "#2563eb", weight: 1.5, dashArray: "6 6", fill: false, opacity: 0.8 }}
            />
          )}
          <Circle
            center={[me.lat, me.lon]}
            radius={Math.min(me.accuracy, 5000)}
            interactive={false}
            pathOptions={{ color: "#2563eb", weight: 1, fillColor: "#2563eb", fillOpacity: 0.1 }}
          />
          <Marker position={[me.lat, me.lon]} icon={meIcon} keyboard={false} title="Your location" alt="Your location" zIndexOffset={500} />
        </>
      )}
      {place && (
        <Marker position={[place.lat, place.lon]} icon={placeIcon} keyboard={false} title={place.name} alt={place.name} zIndexOffset={400}>
          <Tooltip permanent direction="top" offset={[0, -12]} className="afd-place-label">
            {place.name}
            <span className="font-normal opacity-70"> · {place.approx ? "approximate" : place.kind}</span>
          </Tooltip>
        </Marker>
      )}
      <FlyTo target={target} />
      <Ready onReady={onReady} />
    </MapContainer>
  );
}
