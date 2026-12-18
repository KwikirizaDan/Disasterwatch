"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { Box, Globe2, Map as MapIcon, Pause, Play } from "lucide-react";
import { LAYERS } from "@/features/maps/data/layers";
import { CLUSTERS } from "@/features/dashboard/data";
import MapLayersPanel from "./MapLayersPanel";
import ClusterDetail from "./ClusterDetail";

// Leaflet touches `window` on import, so the map renders in the browser only.
const LeafletMap = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-[var(--map-bg)]" />,
});
const AdvancedMap = dynamic(() => import("./AdvancedMap"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 animate-pulse bg-[var(--map-bg)]" />,
});

/**
 * Interactive world map of event clusters (Leaflet).
 * `year` limits each cluster's count to events up to that year (from the timeline slider).
 */
export default function WorldMap({ clusters = CLUSTERS, year, isToday = true, styleId, className = "" }) {
  const { resolvedTheme } = useTheme();
  const containerRef = useRef(null);
  const [enabled, setEnabled] = useState(() => Object.fromEntries(LAYERS.map((l) => [l.id, true])));
  const [selectedId, setSelectedId] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewMode, setViewMode] = useState("flat");
  const [isRotating, setIsRotating] = useState(false);

  const markers = useMemo(
    () =>
      clusters
        .filter((c) => enabled[c.layer])
        .map((c, i) => ({
          ...c,
          count: year == null ? c.years.length : c.years.filter((y) => y <= year).length,
          delay: (i * 0.37) % 2.4,
        }))
        .filter((c) => c.count > 0),
    [clusters, enabled, year]
  );
  const selected = markers.find((m) => m.id === selectedId) ?? null;

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen();
    else containerRef.current?.requestFullscreen?.();
  }, []);

  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === containerRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  return (
    <div
      ref={containerRef}
      className={`world-map relative isolate w-full overflow-hidden border-y bg-[var(--map-bg)] ${
        className || "h-[280px] sm:h-[clamp(340px,70vh,760px)]"
      }`}
    >
      {viewMode === "flat" ? (
        <LeafletMap
          markers={markers}
          selectedId={selectedId}
          onSelect={setSelectedId}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
          styleId={styleId}
        />
      ) : (
        <AdvancedMap
          markers={markers}
          selectedId={selectedId}
          onSelect={setSelectedId}
          styleId={styleId}
          theme={resolvedTheme}
          mode={viewMode}
          isRotating={isRotating}
        />
      )}

      <div className="absolute right-3 top-3 z-[1000] flex items-center gap-1 rounded-lg border bg-card/95 p-1 shadow-sm backdrop-blur" role="group" aria-label="Map view">
        {[
          { id: "flat", label: "Flat", icon: MapIcon },
          { id: "globe", label: "3D globe", icon: Globe2 },
          { id: "tilt", label: "3D tilt", icon: Box },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-label={`${label} map view`}
            aria-pressed={viewMode === id}
            onClick={() => { setViewMode(id); if (id !== "globe") setIsRotating(false); }}
            className={`flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium transition-colors ${viewMode === id ? "bg-foreground text-background" : "hover:bg-muted"}`}
            title={label}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
        {viewMode === "globe" && (
          <button
            type="button"
            aria-label={isRotating ? "Stop globe rotation" : "Rotate globe"}
            aria-pressed={isRotating}
            onClick={() => setIsRotating((current) => !current)}
            className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted"
            title={isRotating ? "Stop rotation" : "Auto-rotate"}
          >
            {isRotating ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
        )}
      </div>

      <MapLayersPanel enabled={enabled} onToggle={(id) => setEnabled((s) => ({ ...s, [id]: !s[id] }))} />

      {selected && (
        <ClusterDetail cluster={selected} year={year} isToday={isToday} onClose={() => setSelectedId(null)} />
      )}
    </div>
  );
}
