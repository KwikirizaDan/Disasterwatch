"use client";

import { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { BASEMAPS } from "@/features/maps/lib/basemaps";
import { MAP_STYLE_BY_ID, mapboxTileUrl } from "@/features/maps/lib/mapStyles";
import { LAYER_BY_ID } from "@/features/maps/data/layers";

const RADAR_INDEX = "https://api.rainviewer.com/public/weather-maps.json";
maplibregl.setWorkerUrl("/vendor/maplibre/maplibre-gl-worker.mjs");

function asFeatures(markers) {
  return {
    type: "FeatureCollection",
    features: markers.map((marker) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: marker.coords },
      properties: {
        id: marker.id,
        count: marker.count,
        color: LAYER_BY_ID[marker.layer]?.color ?? "#3b82f6",
      },
    })),
  };
}

function makeStyle(styleId, theme) {
  const selected = styleId ? MAP_STYLE_BY_ID[styleId] : null;
  const themeMap = theme === "dark" ? BASEMAPS.dark : BASEMAPS.light;
  const baseUrl = selected ? selected.tileUrl ?? mapboxTileUrl(selected.mapboxStyle) : themeMap.base;
  const tileSize = selected?.tileUrl ? 256 : selected ? 512 : 256;
  const attribution = selected?.attribution ?? "&copy; Esri and OpenStreetMap contributors";
  const sources = {
    base: { type: "raster", tiles: [baseUrl], tileSize, attribution, maxzoom: selected?.maxZoom ?? 18 },
  };
  const layers = [{ id: "base", type: "raster", source: "base" }];

  if (!selected) {
    sources.labels = { type: "raster", tiles: [themeMap.labels], tileSize: 256, attribution };
    layers.push({ id: "labels", type: "raster", source: "labels" });
  }

  if (selected?.labelsTileUrl) {
    sources.labels = { type: "raster", tiles: [selected.labelsTileUrl], tileSize: 256, attribution };
    layers.push({ id: "labels", type: "raster", source: "labels" });
  }

  if (selected?.overlay?.kind === "tiles") {
    const { overlay } = selected;
    sources.overlay = {
      type: "raster",
      tiles: [overlay.url],
      tileSize: 256,
      attribution: overlay.attribution,
      maxzoom: overlay.maxNativeZoom,
    };
    layers.push({ id: "overlay", type: "raster", source: "overlay", paint: { "raster-opacity": overlay.opacity } });
  }

  return { style: { version: 8, sources, layers }, selected };
}

/** MapLibre powered 3D globe and tilted map. It stays dynamically imported to keep WebGL out of SSR. */
export default function AdvancedMap({ markers, selectedId, onSelect, styleId, theme, mode, isRotating }) {
  const mapContainer = useRef(null);
  const mapRef = useRef(null);
  const onSelectRef = useRef(onSelect);
  const markersRef = useRef(markers);
  const selectedIdRef = useRef(selectedId);

  useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);
  useEffect(() => {
    markersRef.current = markers;
    const source = mapRef.current?.getSource("events");
    if (source) source.setData(asFeatures(markers));
  }, [markers]);
  useEffect(() => {
    selectedIdRef.current = selectedId;
    const map = mapRef.current;
    if (map?.getLayer("event-circles")) {
      map.setPaintProperty("event-circles", "circle-stroke-color", [
        "case", ["==", ["get", "id"], selectedId ?? ""], "#ffffff", "#172033",
      ]);
      map.setPaintProperty("event-circles", "circle-stroke-width", [
        "case", ["==", ["get", "id"], selectedId ?? ""], 3, 1.5,
      ]);
    }
  }, [selectedId]);

  useEffect(() => {
    if (!mapContainer.current) return undefined;
    const { style, selected } = makeStyle(styleId, theme);
    const map = new maplibregl.Map({
      container: mapContainer.current,
      style,
      center: [20, 12],
      zoom: mode === "globe" ? 1.15 : 1.5,
      projection: { type: mode === "globe" ? "globe" : "mercator" },
      maxPitch: 70,
      dragRotate: true,
      pitchWithRotate: true,
      touchPitch: true,
      attributionControl: { compact: true },
    });
    mapRef.current = map;
    if (process.env.NODE_ENV === "development") window.__DW_MAP_DEBUG__ = map;
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "bottom-right");
    map.addControl(new maplibregl.FullscreenControl(), "bottom-right");

    map.on("style.load", () => {
      map.setProjection({ type: mode === "globe" ? "globe" : "mercator" });
      if (mode === "tilt") map.easeTo({ pitch: 52, bearing: -15, duration: 0 });
      if (map.getSource("events")) return;
      map.addSource("events", { type: "geojson", data: asFeatures(markersRef.current) });
      map.addLayer({
        id: "event-circles",
        type: "circle",
        source: "events",
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["get", "count"], 1, 8, 15, 20],
          "circle-color": ["get", "color"],
          "circle-opacity": 0.9,
          "circle-stroke-color": ["case", ["==", ["get", "id"], selectedIdRef.current ?? ""], "#ffffff", "#172033"],
          "circle-stroke-width": ["case", ["==", ["get", "id"], selectedIdRef.current ?? ""], 3, 1.5],
        },
      });
      map.addLayer({
        id: "event-counts",
        type: "symbol",
        source: "events",
        layout: { "text-field": ["get", "count"], "text-size": 11, "text-font": ["Arial"] },
        paint: { "text-color": "#ffffff", "text-halo-color": "rgba(0,0,0,0.45)", "text-halo-width": 1 },
      });
      map.on("click", "event-circles", (event) => {
        const id = event.features?.[0]?.properties?.id;
        if (id) onSelectRef.current(id);
      });
      map.on("mouseenter", "event-circles", () => { map.getCanvas().style.cursor = "pointer"; });
      map.on("mouseleave", "event-circles", () => { map.getCanvas().style.cursor = ""; });
    });

    return () => {
      map.remove();
      mapRef.current = null;
      if (process.env.NODE_ENV === "development") delete window.__DW_MAP_DEBUG__;
    };
  }, [mode, styleId, theme]);

  // RainViewer publishes its tile path dynamically; add the latest frame when available.
  useEffect(() => {
    if (styleId !== "storm-radar") return undefined;
    let cancelled = false;
    fetch(RADAR_INDEX)
      .then((response) => response.json())
      .then((data) => {
        const frame = data.radar?.past?.at(-1);
        if (!frame || cancelled) return;
        const map = mapRef.current;
        if (!map) return;
        // `isStyleLoaded()` stays false until every tile has loaded, so it can't be used as a
        // readiness check. The event layers are added on "style.load", so they mark the style as ready.
        const addLayer = () => {
          if (cancelled || mapRef.current !== map || map.getSource("radar")) return;
          map.addSource("radar", {
            type: "raster",
            tiles: [`${data.host}${frame.path}/256/{z}/{x}/{y}/2/1_1.png`],
            tileSize: 256,
            maxzoom: 7,
            attribution: "RainViewer",
          });
          map.addLayer(
            { id: "radar", type: "raster", source: "radar", paint: { "raster-opacity": 0.8 } },
            map.getLayer("event-circles") ? "event-circles" : undefined
          );
        };
        if (map.getLayer("event-circles")) addLayer();
        else map.once("style.load", addLayer);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [styleId, mode, theme]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isRotating || mode !== "globe") return undefined;
    let frame;
    const spin = () => {
      if (!map.isMoving()) map.setBearing((map.getBearing() + 0.06) % 360);
      frame = requestAnimationFrame(spin);
    };
    frame = requestAnimationFrame(spin);
    return () => cancelAnimationFrame(frame);
  }, [isRotating, mode, styleId, theme]);

  // MapLibre adds `.maplibregl-map { position: relative }` to the container, which would override
  // `absolute inset-0` and collapse it to 0px tall. Position a wrapper instead and fill it.
  return (
    <div className="absolute inset-0">
      <div ref={mapContainer} className="h-full w-full" aria-label="Interactive 3D disaster map" />
    </div>
  );
}
