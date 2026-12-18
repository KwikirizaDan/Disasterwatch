"use client";

import { useEffect, useState } from "react";
import { TileLayer } from "react-leaflet";

const RAINVIEWER_INDEX = "https://api.rainviewer.com/public/weather-maps.json";
const RADAR_REFRESH_MS = 10 * 60 * 1000;

/** Latest RainViewer radar frame. Re-checks every 10 minutes. */
function RainViewerLayer({ overlay }) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch(RAINVIEWER_INDEX);
        const data = await res.json();
        const frame = data.radar?.past?.at(-1);
        // Colour scheme 2 (Universal Blue), smoothed, with snow shown.
        if (!cancelled && frame) setUrl(`${data.host}${frame.path}/256/{z}/{x}/{y}/2/1_1.png`);
      } catch {
        // Radar is an extra: if it fails, the base map still works.
      }
    };
    load();
    const timer = setInterval(load, RADAR_REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  if (!url) return null;
  return (
    <TileLayer
      key={url}
      url={url}
      opacity={overlay.opacity}
      maxNativeZoom={overlay.maxNativeZoom}
      attribution={overlay.attribution}
      pane="overlayPane"
      noWrap
    />
  );
}

/** The live data layer that belongs to a map style (radar, rainfall, ...). */
export default function StyleOverlay({ overlay }) {
  if (!overlay) return null;
  if (overlay.kind === "rainviewer") return <RainViewerLayer overlay={overlay} />;
  return (
    <TileLayer
      key={overlay.url}
      url={overlay.url}
      opacity={overlay.opacity}
      maxNativeZoom={overlay.maxNativeZoom}
      attribution={overlay.attribution}
      pane="overlayPane"
      noWrap
    />
  );
}
