import Link from "next/link";
import { HazardLabel, SeverityChip, StatusPill } from "@/components/afd/StatusChips";
import { HAZARD_BY_ID } from "@/lib/vocab";
import { formatDate } from "@/lib/format";

/**
 * CoverCard (DESIGN.md §6): image, title, hazard, date range, status pill. The whole card is
 * the link. With no approved cover photo it shows a plain hazard tile, never stock imagery.
 */
export default function CoverCard({ disaster, className = "" }) {
  const Icon = HAZARD_BY_ID[disaster.hazard]?.icon;
  return (
    <Link
      href={`/d/${disaster.slug}`}
      className={`group flex flex-col overflow-hidden rounded-[var(--radius-control)] border bg-card ${className}`}
    >
      <div className="relative flex h-24 items-center justify-center bg-mist">
        {disaster.cover ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={disaster.cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/70 to-transparent" aria-hidden />
          </>
        ) : (
          Icon && <Icon className="h-10 w-10 text-ash" strokeWidth={1.5} aria-hidden />
        )}
      </div>
      <div className="flex flex-col gap-1.5 p-3">
        <p className="font-display text-lg font-semibold leading-tight group-hover:underline">{disaster.title}</p>
        <HazardLabel hazard={disaster.hazard} />
        <p className="text-xs text-muted-foreground">
          {disaster.place} · from {formatDate(disaster.startedAt)}
        </p>
        <div className="flex flex-wrap gap-1.5">
          <StatusPill status={disaster.status} />
          <SeverityChip severity={disaster.severity} />
        </div>
      </div>
    </Link>
  );
}
