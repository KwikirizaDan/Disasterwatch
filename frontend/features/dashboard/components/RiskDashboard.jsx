"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { House, Layers, LocateFixed, Minus, Plus } from "lucide-react";
import GlobalHeader from "@/components/layout/GlobalHeader";
import { RISK_CENTER } from "../lib/riskArea";
import { flight } from "@/features/maps/lib/motion";
import { distanceKm } from "@/features/maps/lib/geo";
import { hasPoint, mapEventsQuery, useMapEvents } from "@/features/events/hooks/useMapEvents";
import PlaceSearch from "./PlaceSearch";
import NearbyEvents from "./NearbyEvents";

const RiskMap = dynamic(() => import("./RiskMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-muted" aria-hidden />,
});

/** Floating control surface: the surface-float utility in app/globals.css. */
const FLOAT = "surface-float";

function IconButton({ label, children, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`flex size-11 items-center justify-center rounded-sm text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${FLOAT}`}
      {...props}
    >
      {children}
    </button>
  );
}

const GEO_OPTIONS = { enableHighAccuracy: true, timeout: 15000, maximumAge: 60_000 };

/** What to say about the person's location, by status. */
const LOCATION_TEXT = {
  locating: "Finding your location…",
  denied: "Location is off. Search for a place, or allow location in your browser settings.",
  failed: "Could not find your location. Search for a place instead.",
  unsupported: "This browser cannot share a location. Search for a place instead.",
};

/**
 * The person's GPS position, asked for once on opening. It stays in the browser: it is not sent
 * to our API or to the place search. `locate()` asks again (the "My location" button).
 */
function useMyLocation() {
  const [me, setMe] = useState(null);
  const [status, setStatus] = useState("idle");

  const request = useCallback((onFound) => {
    if (!("geolocation" in navigator)) {
      setStatus("unsupported");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const found = { lat: coords.latitude, lon: coords.longitude, accuracy: Math.round(coords.accuracy) };
        setMe(found);
        setStatus("found");
        onFound?.(found);
      },
      (err) => setStatus(err.code === err.PERMISSION_DENIED ? "denied" : "failed"),
      GEO_OPTIONS,
    );
  }, []);

  const locate = useCallback(
    (onFound) => {
      setStatus("locating");
      request(onFound);
    },
    [request],
  );

  return { me, status, request, locate };
}

/** Home page (/): a full-screen flood risk map with the global header floating over it. */
export default function RiskDashboard() {
  const [map, setMap] = useState(null);
  const [place, setPlace] = useState(null);
  const [target, setTarget] = useState(null);
  const { me, status, request, locate } = useMyLocation();

  const [nearKm, setNearKm] = useState(25);
  const queryClient = useQueryClient();
  const events = useMapEvents();

  /** Events with their distance from the person, worked out here in the browser. */
  const withDistance = useMemo(
    () => (me ? (events.data ?? []).map((e) => ({ ...e, distanceKm: distanceKm(me, { lat: e.latitude, lon: e.longitude }) })) : []),
    [me, events.data],
  );

  /** The view that frames the person and the bounding box of them plus `event`. */
  const frame = (pos, event) => ({
    key: `me-${event?.id ?? "ring"}-${Date.now()}`,
    kind: "me",
    lat: pos.lat,
    lon: pos.lon,
    bbox: [
      Math.min(pos.lon, event.longitude),
      Math.min(pos.lat, event.latitude),
      Math.max(pos.lon, event.longitude),
      Math.max(pos.lat, event.latitude),
    ],
  });

  /**
   * Where to look once the person is found: the search ring when it holds events; otherwise the
   * person and the nearest event together, so there is always a marker on screen.
   */
  const viewAroundMe = useCallback(async (pos, km) => {
    const data = await queryClient.ensureQueryData(mapEventsQuery).catch(() => null);
    const list = (data?.items ?? []).filter(hasPoint);
    const ranked = list.map((e) => ({ e, d: distanceKm(pos, { lat: e.latitude, lon: e.longitude }) })).sort((a, b) => a.d - b.d);
    if (!ranked.length || ranked[0].d <= km) {
      return { key: `me-ring-${Date.now()}`, kind: "me", lat: pos.lat, lon: pos.lon, radiusKm: km };
    }
    return frame(pos, ranked[0].e);
  }, [queryClient]);

  const flyToMe = useCallback(
    async (pos, km = nearKm) => setTarget(await viewAroundMe(pos, km)),
    [viewAroundMe, nearKm],
  );

  // Ask for the location once on opening. A searched place already on screen keeps the view.
  useEffect(() => {
    request(async (pos) => {
      const view = await viewAroundMe(pos, 25);
      setTarget((t) => (t?.kind === "place" ? t : view));
    });
  }, [request, viewAroundMe]);

  const changeRadius = (km) => {
    setNearKm(km);
    if (me) flyToMe(me, km);
  };
  const selectPlace = (p) => {
    setPlace(p);
    setTarget({ key: `place-${p.id}-${Date.now()}`, kind: "place", lat: p.lat, lon: p.lon, bbox: p.bbox });
  };

  return (
    <div className="relative flex min-h-dvh flex-col gap-3 p-3 md:block md:h-dvh md:overflow-hidden md:p-0">
      <h1 className="sr-only">Action For Disaster: live flood risk</h1>

      {/* Map: full-bleed background on desktop, a tall block on phones. */}
      <div className="relative h-[70vh] overflow-hidden rounded-[var(--radius-panel)] md:absolute md:inset-0 md:h-auto md:rounded-none">
        <RiskMap onReady={setMap} me={me} place={place} target={target} nearKm={me ? nearKm : null} />
      </div>

      <div className="md:absolute md:inset-x-4 md:top-4 md:z-[500]">
        <GlobalHeader />
      </div>

      {/* Place search and "my location", under the header. */}
      <div className="flex flex-col gap-2 md:absolute md:top-[5.25rem] md:bottom-28 md:left-4 md:z-[600] md:w-[26rem] md:pointer-events-none md:[&>*]:pointer-events-auto">
        <div className="flex gap-2">
          <PlaceSearch className="min-w-0 flex-1" selected={place} onSelect={selectPlace} onClear={() => setPlace(null)} />
          <IconButton
            label="Show my location"
            aria-pressed={status === "found"}
            onClick={() => {
              if (me) {
                flyToMe(me);
                request();
              } else {
                locate(flyToMe);
              }
            }}
          >
            <LocateFixed className={`h-4 w-4 ${status === "found" ? "text-[#2563eb]" : ""}`} aria-hidden />
          </IconButton>
        </div>
        {LOCATION_TEXT[status] && (
          <p aria-live="polite" className="glass glass-strong px-3 py-2 text-[0.8125rem] text-muted-foreground">
            {LOCATION_TEXT[status]}
          </p>
        )}
        {me && (
          <NearbyEvents
            className="max-h-80 md:max-h-none md:min-h-0 md:shrink"
            me={me}
            events={withDistance}
            loading={events.isPending}
            nearKm={nearKm}
            onRadius={changeRadius}
            onShow={(e) => setTarget({ key: `event-${e.id}-${Date.now()}`, kind: "event", lat: e.latitude, lon: e.longitude, zoom: 13 })}
            onShowNearest={(e) => setTarget(frame(me, e))}
          />
        )}
      </div>

      {/* Severity legend, bottom-left over the map. */}
      <div className="glass glass-strong w-56 p-3 md:absolute md:bottom-4 md:left-4 md:z-[500]">
        <div className="flex justify-between text-[0.8125rem] font-medium">
          <span>Low</span>
          <span>High</span>
        </div>
        <div className="mt-1 h-2.5 rounded-full" style={{ background: "linear-gradient(90deg,#7fb069,#e3b505,#e8710a,#c8261b)" }} aria-hidden />
        <p className="mt-1.5 text-[0.8125rem] text-muted-foreground">Flood risk index · sample data</p>
      </div>

      {/* Map controls, bottom-right. */}
      <div className="absolute right-6 top-[62vh] z-[500] hidden flex-col gap-2 md:right-4 md:top-auto md:bottom-4 md:flex">
        <Link href="/maps" aria-label="Map layers" title="Map layers" className={`flex size-11 items-center justify-center rounded-sm text-foreground hover:bg-muted ${FLOAT}`}>
          <Layers className="h-4 w-4" aria-hidden />
        </Link>
        <IconButton label="Back to Kampala" onClick={() => map?.flyTo(RISK_CENTER, 12, flight(1.6))}>
          <House className="h-4 w-4" aria-hidden />
        </IconButton>
        <IconButton label="Zoom in" onClick={() => map?.zoomIn()}>
          <Plus className="h-4 w-4" aria-hidden />
        </IconButton>
        <IconButton label="Zoom out" onClick={() => map?.zoomOut()}>
          <Minus className="h-4 w-4" aria-hidden />
        </IconButton>
      </div>
    </div>
  );
}
