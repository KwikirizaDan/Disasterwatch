"use client";

import Link from "next/link";
import { ArrowRight, Navigation } from "lucide-react";
import { cn } from "cn";
import PingDot, { levelOf } from "@/components/dashboard/PingDot";
import { formatKm } from "@/features/maps/lib/geo";

/** Search radius choices, in kilometres. */
export const RADII = [10, 25, 50, 100];

/**
 * "Near you": live events within the chosen radius of the person, nearest first. Each row flies
 * the map to the event; "Details" opens its page. With nothing in range it names the nearest
 * event so there is always something to look at. Distances are worked out in the browser.
 */
export default function NearbyEvents({ me, events, loading, nearKm, onRadius, onShow, onShowNearest, className }) {
  const ranked = events.map((e) => ({ e, km: e.distanceKm })).sort((a, b) => a.km - b.km);
  const inRange = ranked.filter((r) => r.km <= nearKm);
  const nearest = ranked[0];
  const accuracy = me.accuracy >= 1000 ? `${(me.accuracy / 1000).toFixed(1)} km` : `${me.accuracy} m`;

  return (
    <section aria-labelledby="near-you" className={cn("glass glass-strong flex min-h-0 flex-col p-3", className)}>
      <div className="flex items-center justify-between gap-2">
        <h2 id="near-you" className="text-sm font-semibold">
          Near you
        </h2>
        <div role="radiogroup" aria-label="Search radius" className="flex gap-0.5 rounded-sm bg-muted p-0.5">
          {RADII.map((km) => (
            <button
              key={km}
              type="button"
              role="radio"
              aria-checked={nearKm === km}
              onClick={() => onRadius(km)}
              className={cn(
                "h-7 rounded-sm px-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
                nearKm === km && "bg-card text-foreground shadow-sm ring-1 ring-border",
              )}
            >
              {km} km
            </button>
          ))}
        </div>
      </div>
      <p className="mt-1 text-xs text-muted-foreground" aria-live="polite">
        {loading
          ? "Looking for live events…"
          : `${inRange.length} live ${inRange.length === 1 ? "event" : "events"} within ${nearKm} km. Your location is accurate to about ${accuracy} and stays on this device.`}
      </p>

      {inRange.length > 0 && (
        <ul className="mt-2 -mx-1 flex min-h-0 flex-col overflow-y-auto">
          {inRange.map(({ e, km }) => (
            <li key={e.id} className="flex items-center gap-2 rounded-sm px-1 py-1.5 hover:bg-muted/60">
              <button
                type="button"
                onClick={() => onShow(e)}
                className="flex min-w-0 flex-1 items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-ring"
                aria-label={`Show ${e.title} on the map, ${formatKm(km)} away`}
              >
                <PingDot severity={e.severity} status={e.status} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{e.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {levelOf(e.severity).label} · {e.category?.name ?? "Hazard"}
                    {e.district ? ` · ${e.district.name}` : ""}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-xs tabular-nums text-foreground">{formatKm(km)}</span>
              </button>
              <Link
                href={`/events/${e.id}`}
                aria-label={`Details for ${e.title}`}
                className="flex size-7 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:bg-card hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {!loading && inRange.length === 0 && nearest && (
        <div className="mt-2 rounded-sm border bg-card p-2.5">
          <p className="text-xs text-muted-foreground">Nearest live event</p>
          <p className="mt-0.5 flex items-center gap-2 text-sm font-medium">
            <PingDot severity={nearest.e.severity} status={nearest.e.status} />
            <span className="min-w-0 flex-1 truncate">{nearest.e.title}</span>
            <span className="shrink-0 font-mono text-xs tabular-nums">{formatKm(nearest.km)}</span>
          </p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => onShowNearest(nearest.e)}
              className="inline-flex h-8 items-center gap-1.5 rounded-sm border px-2.5 text-xs font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Navigation className="size-3.5" aria-hidden />
              Show it and me
            </button>
            <Link
              href={`/events/${nearest.e.id}`}
              className="inline-flex h-8 items-center gap-1 rounded-sm px-2 text-xs font-medium text-primary hover:underline"
            >
              Details
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      )}

      {!loading && ranked.length === 0 && <p className="mt-2 text-sm text-muted-foreground">No live events have a map position yet.</p>}
    </section>
  );
}
