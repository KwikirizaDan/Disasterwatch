"use client";

import { useState } from "react";
import { useMap, useMapEvents } from "react-leaflet";
import { Plus, Minus, Maximize2, Minimize2 } from "lucide-react";

function MapButton({ label, icon: Icon, onClick, disabled }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="flex h-8 w-8 items-center justify-center rounded-md border bg-card text-card-foreground shadow-sm transition-colors hover:bg-muted disabled:opacity-40"
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

/** Zoom in / zoom out / full-screen buttons. Must render inside <MapContainer>. */
export default function MapControls({ isFullscreen, onToggleFullscreen }) {
  const map = useMap();
  const [zoom, setZoom] = useState(() => map.getZoom());
  useMapEvents({ zoomend: () => setZoom(map.getZoom()) });

  return (
    <div
      className="absolute bottom-8 right-3 z-[1000] flex flex-col gap-1.5"
      // Keep clicks on the buttons from also panning/zooming the map.
      onDoubleClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <MapButton label="Zoom in" icon={Plus} onClick={() => map.zoomIn()} disabled={zoom >= map.getMaxZoom()} />
      <MapButton label="Zoom out" icon={Minus} onClick={() => map.zoomOut()} disabled={zoom <= map.getMinZoom()} />
      <MapButton
        label={isFullscreen ? "Exit full screen" : "Full screen"}
        icon={isFullscreen ? Minimize2 : Maximize2}
        onClick={onToggleFullscreen}
      />
    </div>
  );
}
