"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { useTheme } from "next-themes";
import { BASEMAPS, BASEMAP_ATTRIBUTION, LABELS_MIN_ZOOM } from "@/features/maps/lib/basemaps";
import { MAP_STYLE_BY_ID, mapboxTileUrl } from "@/features/maps/lib/mapStyles";
import StyleOverlay from "./StyleOverlay";
import ClusterMarker from "./ClusterMarker";
import MapControls from "./MapControls";
import { flight } from "@/features/maps/lib/motion";

// Inhabited world, used for the initial view and to stop panning off into empty space.
const WORLD_VIEW = [
  [-50, -165],
  [72, 175],
];
// Panning limits: the full width of the world, trimmed at the poles.
const MAX_BOUNDS = [
  [-62, -180],
  [80, 180],
];
const START_CENTER = [22, 10];

// Leaflet finishes zoom animations on a 250ms timer that `map.remove()` doesn't cancel. If the map
// unmounts mid-zoom (e.g. zoom, then switch to 3D), that timer reads the deleted map pane and throws
// "Cannot read properties of undefined (reading '_leaflet_pos')". Make removed maps ignore it.
if (!L.Map.prototype.__dwRemovalGuard) {
  const onZoomTransitionEnd = L.Map.prototype._onZoomTransitionEnd;
  const getMapPanePos = L.Map.prototype._getMapPanePos;
  L.Map.include({
    __dwRemovalGuard: true,
    _onZoomTransitionEnd() {
      if (this._mapPane) onZoomTransitionEnd.call(this);
    },
    _getMapPanePos() {
      return this._mapPane ? getMapPanePos.call(this) : new L.Point(0, 0);
    },
  });
}

/**
 * Keeps the world at least as wide as the map box, so wide screens never show
 * empty space at the sides. Re-runs when the box is resized (incl. full screen).
 */
function FillWidth() {
  const map = useMap();
  useEffect(() => {
    const fit = () => {
      const minZoom = Math.max(0, Math.log2(map.getSize().x / 256));
      map.setMinZoom(minZoom);
      if (map.getZoom() < minZoom) map.setView(START_CENTER, minZoom, { animate: false });
    };
    fit();
    map.on("resize", fit);
    return () => map.off("resize", fit);
  }, [map]);
  return null;
}

/** Flies to the selected cluster, closer in than the world view (a jump under reduced motion). */
function FlyToSelected({ marker }) {
  const map = useMap();
  const lat = marker?.coords[1];
  const lon = marker?.coords[0];
  useEffect(() => {
    if (lat == null || lon == null) return;
    map.flyTo([lat, lon], Math.max(map.getZoom(), 5), flight(1.4));
  }, [map, lat, lon]);
  return null;
}

/** Shows the place-name label layer only once zoomed in. */
function Labels({ url }) {
  const [zoom, setZoom] = useState(null);
  const map = useMapEvents({ zoomend: () => setZoom(map.getZoom()) });
  const current = zoom ?? map.getZoom();
  if (current < LABELS_MIN_ZOOM) return null;
  return <TileLayer key={url} url={url} pane="shadowPane" />;
}

/**
 * The Leaflet map itself. Browser-only: WorldMap loads it with `ssr: false`.
 * `styleId` picks a Mapbox style from lib/map/mapStyles.js; without it the
 * theme-aware Esri grey basemap is used.
 */
export default function LeafletMap({ markers, selectedId, onSelect, isFullscreen, onToggleFullscreen, styleId }) {
  const { resolvedTheme } = useTheme();
  const style = resolvedTheme === "dark" ? BASEMAPS.dark : BASEMAPS.light;
  const mapStyle = styleId ? MAP_STYLE_BY_ID[styleId] : null;

  return (
    <MapContainer
      bounds={WORLD_VIEW}
      maxBounds={MAX_BOUNDS}
      maxBoundsViscosity={1}
      minZoom={0}
      maxZoom={10}
      zoomSnap={0.25}
      zoomControl={false}
      scrollWheelZoom={false}
      worldCopyJump={false}
      className="h-full w-full"
    >
      {mapStyle ? (
        <>
          <TileLayer
            key={mapStyle.id}
            url={mapStyle.tileUrl ?? mapboxTileUrl(mapStyle.mapboxStyle)}
            attribution={mapStyle.attribution}
            tileSize={mapStyle.tileUrl ? 256 : 512}
            zoomOffset={mapStyle.tileUrl ? 0 : -1}
            maxZoom={mapStyle.maxZoom ?? 18}
            noWrap
          />
          {mapStyle.labelsTileUrl && <TileLayer url={mapStyle.labelsTileUrl} attribution={mapStyle.attribution} pane="shadowPane" noWrap />}
          <StyleOverlay key={`overlay-${mapStyle.id}`} overlay={mapStyle.overlay} />
        </>
      ) : (
        <>
          {/* `key` remounts the layer so the theme switch swaps tiles cleanly. */}
          <TileLayer key={style.base} url={style.base} attribution={BASEMAP_ATTRIBUTION} noWrap />
          <Labels url={style.labels} />
        </>
      )}
      <FillWidth />

      {markers.map((m) => (
        <ClusterMarker key={m.id} cluster={m} selected={m.id === selectedId} delay={m.delay} onSelect={onSelect} />
      ))}

      <FlyToSelected marker={markers.find((m) => m.id === selectedId)} />

      <MapControls isFullscreen={isFullscreen} onToggleFullscreen={onToggleFullscreen} />
    </MapContainer>
  );
}
