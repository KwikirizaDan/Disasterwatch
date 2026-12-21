import Link from "next/link";
import RelativeTime from "@/components/afd/RelativeTime";
import { HAZARD_BY_ID, SEVERITY } from "@/lib/vocab";
import { CURRENT_SITUATION } from "@/features/alerts/situation";

/** "Flood watch for Kampala": hazard, severity and place in one plain sentence. */
export function situationTitle(s = CURRENT_SITUATION) {
  const hazard = HAZARD_BY_ID[s.hazard]?.label ?? "Hazard";
  const severity = (SEVERITY[s.severity]?.label ?? "Watch").toLowerCase();
  return `${hazard} ${severity} for ${s.place}`;
}

/**
 * Slim bar above the header with the current risk for the area: severity shape and tint, a
 * one-line summary, when it was updated, and a link to alerts. Severity colour is used only as an
 * icon fill and a background tint, never as text colour (DESIGN.md §3). Warning and critical get
 * a pulsing dot; watch stays still.
 */
export default function SituationRail({ situation = CURRENT_SITUATION }) {
  const sev = SEVERITY[situation.severity] ?? SEVERITY.watch;
  const Icon = sev.icon;
  const urgent = situation.severity !== "watch";

  return (
    <Link
      href={situation.href}
      className="surface-float group flex min-h-10 w-full items-center gap-3 overflow-hidden rounded-full py-1 pl-1 pr-4 text-sm transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span
        className="flex shrink-0 items-center gap-2 rounded-full px-3 py-1 font-semibold text-foreground"
        style={{ backgroundColor: `color-mix(in srgb, ${sev.color} 22%, transparent)` }}
      >
        {urgent ? (
          <span className="afd-live-dot size-2.5 rounded-full" style={{ backgroundColor: sev.color }} aria-hidden />
        ) : (
          <Icon className="h-3.5 w-3.5" style={{ color: sev.color, fill: sev.color }} strokeWidth={1.75} aria-hidden />
        )}
        {situationTitle(situation)}
      </span>
      <span className="min-w-0 flex-1 truncate text-foreground">{situation.summary}</span>
      <span className="hidden shrink-0 text-xs text-muted-foreground md:inline">
        <RelativeTime iso={situation.updatedAt} prefix="Updated " />
      </span>
      {situation.sample && (
        <span className="hidden shrink-0 rounded-full border px-2 py-0.5 text-xs text-muted-foreground sm:inline">Sample data</span>
      )}
      <span className="shrink-0 font-semibold text-primary group-hover:underline">See alerts</span>
    </Link>
  );
}
