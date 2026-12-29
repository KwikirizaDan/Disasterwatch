"use client";
import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import RelativeTime from "@/components/afd/RelativeTime";
import { HAZARD_BY_ID, SEVERITY } from "@/lib/vocab";
import { CURRENT_SITUATION } from "@/features/alerts/situation";

/** "Flood watch for Kampala": hazard, severity and place in one plain sentence. */
export function situationTitle(s = CURRENT_SITUATION) {
  const hazard = HAZARD_BY_ID[s.hazard]?.label ?? "Hazard";
  const severity = (SEVERITY[s.severity]?.label ?? "Watch").toLowerCase();
  return `${hazard} ${severity} for ${s.place}`;
}

const DISMISSED_KEY = "afd:situation-dismissed";
const SERVER = "\u0000server";
const listeners = new Set();

/** One alert's identity: a change in severity, place or update brings the bar back. */
const situationId = (s) =>
  [s.hazard, s.severity, s.place, s.updatedAt].join("|");

function subscribe(listener) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readDismissed() {
  try {
    return window.localStorage.getItem(DISMISSED_KEY);
  } catch {
    return null;
  }
}

function dismiss(id) {
  try {
    window.localStorage.setItem(DISMISSED_KEY, id);
  } catch {
    /* storage unavailable: the bar hides until the next page load */
  }
  listeners.forEach((l) => l());
}

/**
 * Slim bar above the header with the current risk for the area: severity shape and tint, a
 * one-line summary, when it was updated, and a link to alerts. Severity colour is used only as an
 * icon fill and a background tint, never as text colour (DESIGN.md §3). Warning and critical get
 * a pulsing dot; watch stays still. Opening it or pressing the close button hides it until this
 * alert changes; the alert stays on /alerts.
 */
export default function SituationRail({ situation = CURRENT_SITUATION }) {
  const sev = SEVERITY[situation.severity] ?? SEVERITY.watch;
  const Icon = sev.icon;
  const urgent = situation.severity !== "watch";
  const id = situationId(situation);
  const pathname = usePathname() || "/";
  const onAlertsPage =
    pathname === situation.href || pathname.startsWith(`${situation.href}/`);
  // The server cannot see what this browser dismissed, so it renders nothing and the bar appears
  // after hydration: no flash of a bar that was already closed.
  const stored = useSyncExternalStore(subscribe, readDismissed, () => SERVER);
  const dismissed = stored === SERVER || stored === id;
  // Reaching the alerts page by any route counts as having seen this alert.
  useEffect(() => {
    if (onAlertsPage) dismiss(id);
  }, [onAlertsPage, id]);
  if (dismissed || onAlertsPage) return null;

  return (
    <div className="surface-float group relative mb-2 flex w-full items-center overflow-hidden rounded-sm text-sm transition-colors hover:bg-muted">
      <Link
        href={situation.href}
        onClick={() => dismiss(id)}
        className="flex min-h-10 min-w-0 flex-1 items-center gap-3 rounded-sm py-1 pl-1 pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span
          className="flex shrink-0 items-center gap-2 rounded-sm px-3 py-1 font-semibold text-foreground"
          style={{
            backgroundColor: `color-mix(in srgb, ${sev.color} 22%, transparent)`,
          }}
        >
          {urgent ? (
            <span
              className="afd-live-dot size-2.5 rounded-full"
              style={{ backgroundColor: sev.color }}
              aria-hidden
            />
          ) : (
            <Icon
              className="h-3.5 w-3.5"
              style={{ color: sev.color, fill: sev.color }}
              strokeWidth={1.75}
              aria-hidden
            />
          )}
          {situationTitle(situation)}
        </span>
        <span className="min-w-0 flex-1 truncate text-foreground">
          {situation.summary}
        </span>
        <span className="hidden shrink-0 text-xs text-muted-foreground md:inline">
          <RelativeTime iso={situation.updatedAt} prefix="Updated " />
        </span>
        {situation.sample && (
          <span className="hidden shrink-0 rounded-sm border px-2 py-0.5 text-xs text-muted-foreground sm:inline">
            Sample data
          </span>
        )}
        <span className="shrink-0 font-semibold text-primary group-hover:underline">
          See alerts
        </span>
      </Link>
      <button
        type="button"
        onClick={() => dismiss(id)}
        aria-label="Hide this alert bar"
        className="mr-1 flex size-8 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        <X className="size-4" aria-hidden />
      </button>
    </div>
  );
}
