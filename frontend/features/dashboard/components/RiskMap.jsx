"use client";

import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import L from "leaflet";
import { Circle, MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import { useTheme } from "next-themes";
import { BASEMAPS, BASEMAP_ATTRIBUTION, BASEMAP_MAX_ZOOM } from "@/features/maps/lib/basemaps";
import { MAPBOX_TOKEN, MAP_STYLE_BY_ID, mapboxTileUrl } from "@/features/maps/lib/mapStyles";

// "Hazard Terrain" (Mapbox Outdoors): relief, contours, rivers and land cover.
const HAZARD_TERRAIN = MAP_STYLE_BY_ID["hazard-terrain"];

import { RISK_CENTER } from "../lib/riskArea";
import EventMarkers from "@/features/events/components/EventMarkers";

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

function Ready({ onReady }) {
  const map = useMap();
  useEffect(() => {
    onReady?.(map);
  }, [map, onReady]);
  return null;
}

export default function RiskMap({ onReady }) {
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
      <EventMarkers include={RISK_CENTER} />
      <Ready onReady={onReady} />
    </MapContainer>
  );
}
