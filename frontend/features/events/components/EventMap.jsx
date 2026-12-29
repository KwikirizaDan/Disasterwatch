"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useState } from "react";
import L from "leaflet";
import { Circle, GeoJSON, MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import { Map as MapIcon, Satellite } from "lucide-react";
import { cn } from "cn";
import { isLive, severityColor } from "@/components/dashboard/PingDot";
import { MAPBOX_TOKEN, mapboxTileUrl } from "@/features/maps/lib/mapStyles";
import { pingIcon } from "../lib/pingIcon";
import { RING_BANDS, formatDistance, reachMetres } from "../lib/impactArea";

const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services";
const ESRI_CREDIT = "Tiles &copy; Esri &mdash; Esri, Maxar, Earthstar Geographics, USGS, OpenStreetMap contributors";
const MAPBOX_CREDIT = '&copy; <a href="https://www.mapbox.com/about/maps/">Mapbox</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

/**
 * Real-world basemaps. With a Mapbox token: satellite with streets, and outdoors (terrain, rivers,
 * contours). Without one: Esri's keyless World Imagery and World Topo.
 */
const BASEMAP = {
  satellite: MAPBOX_TOKEN
    ? { url: mapboxTileUrl("satellite-streets-v12"), mapbox: true, credit: MAPBOX_CREDIT }
    : {
        url: `${ESRI}/World_Imagery/MapServer/tile/{z}/{y}/{x}`,
        labels: `${ESRI}/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}`,
        credit: ESRI_CREDIT,
      },
  map: MAPBOX_TOKEN
    ? { url: mapboxTileUrl("outdoors-v12"), mapbox: true, credit: MAPBOX_CREDIT }
    : { url: `${ESRI}/World_Topo_Map/MapServer/tile/{z}/{y}/{x}`, credit: ESRI_CREDIT },
};
const MAX_ZOOM = 18;

/** Fits the view to the affected area (or rings), with room around it. */
function FitTo({ bounds }) {
  const map = useMap();
  useEffect(() => {
    if (bounds?.isValid()) map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15, animate: false });
  }, [map, bounds]);
  return null;
}

/**
 * A real map centred on one event: its pulsing marker and the affected area. A staff-mapped
 * area (`area`, GeoJSON) is drawn as-is; otherwise, when the point is exact, rings show the
 * estimated reach from hazard and severity, labelled as an estimate. `position` is [lat, lon].
 */
export default function EventMap({ position, severity, status, hazard, area, exact = true, label, zoom = 11 }) {
  const [layer, setLayer] = useState("satellite");
  const base = BASEMAP[layer];
  const color = severityColor(severity);
  const icon = useMemo(() => pingIcon({ severity, live: isLive(status), selected: true }), [severity, status]);

  const reach = area || !exact ? null : reachMetres(hazard, severity);
  const [lat, lon] = position;
  const bounds = useMemo(() => {
    if (area) {
      try {
        return L.geoJSON(area).getBounds();
      } catch {
        return null;
      }
    }
    return reach ? L.latLng(lat, lon).toBounds(reach * 2) : null;
  }, [area, reach, lat, lon]);

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={position}
        zoom={zoom}
        minZoom={4}
        maxZoom={MAX_ZOOM}
        scrollWheelZoom={false}
        className="h-full w-full"
        aria-label={label}
      >
        <TileLayer
          key={layer}
          url={base.url}
          attribution={base.credit}
          maxZoom={MAX_ZOOM}
          {...(base.mapbox ? { tileSize: 512, zoomOffset: -1 } : {})}
        />
        {base.labels && <TileLayer key={`${layer}-labels`} url={base.labels} maxZoom={MAX_ZOOM} />}

        {area && (
          <GeoJSON
            data={area}
            interactive={false}
            style={{ color, weight: 2, fillColor: color, fillOpacity: 0.25 }}
          />
        )}
        {reach &&
          RING_BANDS.map((band) => (
            <Circle
              key={band.key}
              center={position}
              radius={reach * band.share}
              interactive={false}
              pathOptions={{
                color,
                weight: band.key === "outer" ? 1.5 : 1,
                dashArray: band.key === "outer" ? "6 6" : undefined,
                fillColor: color,
                fillOpacity: band.fill,
              }}
            />
          ))}

        <Marker position={position} icon={icon} title={label} alt={label} keyboard={false} />
        <FitTo bounds={bounds} />
      </MapContainer>

      {/* Basemap switch, top-right over the map. */}
      <div role="radiogroup" aria-label="Map type" className="absolute top-3 right-3 z-[500] flex gap-1 rounded-sm border bg-card/95 p-1 shadow-sm backdrop-blur">
        {[
          { id: "satellite", text: "Satellite", Icon: Satellite },
          { id: "map", text: "Map", Icon: MapIcon },
        ].map(({ id, text, Icon }) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={layer === id}
            onClick={() => setLayer(id)}
            className={cn(
              "flex h-8 items-center gap-1.5 rounded-sm px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
              layer === id ? "bg-foreground text-background" : "text-foreground hover:bg-muted",
            )}
          >
            <Icon className="size-3.5" aria-hidden />
            {text}
          </button>
        ))}
      </div>

      {/* What the shapes mean, bottom-left over the map. */}
      {(area || reach) && (
        <div className="absolute bottom-6 left-3 z-[500] max-w-64 rounded-sm border bg-card/95 p-2.5 sm:p-3 text-xs shadow-sm backdrop-blur">
          {area ? (
            <>
              <p className="font-semibold text-foreground">Mapped affected area</p>
              <p className="mt-1 text-muted-foreground">Drawn by verified staff.</p>
            </>
          ) : (
            <>
              <p className="font-semibold text-foreground">Estimated reach: about {formatDistance(reach)}</p>
              <ul className="mt-2 hidden flex-col gap-1 sm:flex">
                {[...RING_BANDS].reverse().map((band) => (
                  <li key={band.key} className="flex items-center gap-2 text-foreground">
                    <span
                      className={cn("size-3 shrink-0 rounded-full", band.key === "outer" && "border border-dashed")}
                      style={{ background: color, opacity: 0.25 + band.fill * 2, borderColor: color }}
                      aria-hidden
                    />
                    {band.label}, {formatDistance(Math.round(reach * band.share))}
                  </li>
                ))}
              </ul>
              <p className="mt-1 text-muted-foreground sm:mt-2">
                <span className="sm:hidden">An estimate, not measured.</span>
                <span className="hidden sm:inline">Estimated from the hazard type and severity, not measured on the ground.</span>
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
